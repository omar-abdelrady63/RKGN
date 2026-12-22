import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  CircularProgress,
  IconButton,
  Button,
  Snackbar,
  Alert,
  Tooltip,
  TextField,
  InputAdornment,
  useMediaQuery,
  Drawer,
  useTheme,
  Stack,
} from '@mui/material';
import {
  ArrowLeft,
  Download,
  Save,
  Sparkles,
  Send,
  AlertCircle,
  Search,
  PanelLeft,
  Pencil,
  FileDown,
  History,
  Share2,
  FolderGit2,
  X,
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  getProject,
  getProjectPreview,
  aiEditCode,
  aiIterateProject,
  getAiUsage,
} from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { buildFileTree, getLanguageFromFilename } from '../utils/fileTree';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../theme/tokens';
import SEO from '../components/SEO';
import RepoFileTree from '../components/ide/RepoFileTree';
import VersionHistoryDialog from '../components/ide/VersionHistoryDialog';
import ShareDialog from '../components/ide/ShareDialog';
import GitHubExportDialog from '../components/ide/GitHubExportDialog';
import ProjectAiReviewDialog from '../components/ide/ProjectAiReviewDialog';

const AI_QUICK_PROMPTS = [
  'Add input validation',
  'Improve error handling',
  'Add documentation comments',
];

const AI_PROJECT_PROMPTS = [
  'Add JWT auth and role-based access middleware',
  'Add structured logging and a health check route',
  'Add pagination and search filtering to list endpoints',
];

export default function ProjectViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;
  const isDark = mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isNarrow = useMediaQuery(theme.breakpoints.down('lg'));

  const [project, setProject] = useState(null);
  const [fileTree, setFileTree] = useState({});
  const [flatFiles, setFlatFiles] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [editorContent, setEditorContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoSave, setAutoSave] = useState(false);
  const [dirtyPaths, setDirtyPaths] = useState(() => new Set());
  const [validationErrors, setValidationErrors] = useState([]);
  const [toast, setToast] = useState({ open: false, text: '', severity: 'success' });

  const [aiInstruction, setAiInstruction] = useState('');
  const [aiScope, setAiScope] = useState('file');
  const [aiPanelOpen, setAiPanelOpen] = useState(true);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiUsage, setAiUsage] = useState(null);
  const [aiProjectPlan, setAiProjectPlan] = useState(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [githubOpen, setGithubOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [fileSearch, setFileSearch] = useState('');

  const editorRef = useRef(null);

  const showToast = useCallback((text, severity = 'success') => {
    setToast({ open: true, text, severity });
  }, []);

  const loadProjectWorkspace = useCallback(async () => {
    if (!id) return;
    try {
      const [projectRes, filesRes] = await Promise.all([
        getProject(id),
        getProjectPreview(id),
      ]);

      setProject(projectRes.data);
      setFileTree(buildFileTree(filesRes.data));

      const flat = {};
      filesRes.data.forEach((f) => {
        flat[f.path] = f;
      });
      setFlatFiles(flat);

      const firstFile = filesRes.data[0];
      if (firstFile) {
        setSelectedFile(firstFile);
        setEditorContent(firstFile.content);
      } else {
        setSelectedFile(null);
        setEditorContent('');
      }
      setDirtyPaths(new Set());
      setValidationErrors([]);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load project files.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const storedAutoSave = localStorage.getItem('editorAutoSave');
    if (storedAutoSave !== null) {
      setAutoSave(storedAutoSave === 'true');
    }
    loadProjectWorkspace();
    getAiUsage()
      .then((res) => setAiUsage(res.data || null))
      .catch(() => {});
  }, [loadProjectWorkspace]);

  const unsavedChanges = selectedFile ? dirtyPaths.has(selectedFile.path) : false;

  const handleManualSave = useCallback(() => {
    if (!selectedFile) return;
    setFlatFiles((prev) => ({
      ...prev,
      [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent },
    }));
    setDirtyPaths((prev) => {
      const next = new Set(prev);
      next.delete(selectedFile.path);
      return next;
    });
    showToast('Changes saved locally', 'success');
  }, [selectedFile, editorContent, showToast]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!autoSave && unsavedChanges && validationErrors.length === 0 && selectedFile) {
          handleManualSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [autoSave, unsavedChanges, validationErrors.length, selectedFile, handleManualSave]);

  const handleFileSelect = (fileItem) => {
    if (selectedFile) {
      setFlatFiles((prev) => ({
        ...prev,
        [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent },
      }));
    }
    setSelectedFile(fileItem);
    const current = flatFiles[fileItem.path] || fileItem;
    setEditorContent(current.content ?? '');
    setValidationErrors([]);
    if (isMobile) setMobileDrawerOpen(false);
  };

  const handleEditorChange = (value) => {
    const nextValue = value ?? '';
    setEditorContent(nextValue);
    if (!selectedFile) return;

    if (autoSave) {
      setFlatFiles((prev) => ({
        ...prev,
        [selectedFile.path]: { ...prev[selectedFile.path], content: nextValue },
      }));
    } else {
      setDirtyPaths((prev) => {
        const next = new Set(prev);
        next.add(selectedFile.path);
        return next;
      });
    }
  };

  const handleEditorValidation = (markers) => {
    setValidationErrors(markers.filter((m) => m.severity === 8));
  };

  const handleDownloadFile = () => {
    if (!selectedFile) return;
    const blob = new Blob([editorContent], { type: 'text/plain' });
    saveAs(blob, selectedFile.name || selectedFile.path.split('/').pop() || 'file.txt');
  };

  const getCurrentFilesSnapshot = useCallback(() => {
    const snapshot = { ...flatFiles };
    if (selectedFile) {
      snapshot[selectedFile.path] = {
        ...snapshot[selectedFile.path],
        path: selectedFile.path,
        content: editorContent,
      };
    }
    return Object.values(snapshot).map((f) => ({
      path: f.path,
      content: f.content ?? '',
    }));
  }, [flatFiles, selectedFile, editorContent]);

  const handleDownloadProject = async () => {
    if (!project) return;
    try {
      const filesToZip = getCurrentFilesSnapshot();
      const zip = new JSZip();
      filesToZip.forEach((f) => zip.file(f.path, f.content));
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${project.projectSlug || 'project'}.zip`);
      showToast('Project ZIP downloaded with current edits.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not package ZIP archive.', 'error');
    }
  };

  const handleNavigateToError = (marker) => {
    if (!editorRef.current) return;
    editorRef.current.revealPosition({ lineNumber: marker.startLineNumber, column: marker.startColumn });
    editorRef.current.setPosition({ lineNumber: marker.startLineNumber, column: marker.startColumn });
    editorRef.current.focus();
  };

  const handleAiEdit = async (customPrompt) => {
    const promptText = (typeof customPrompt === 'string' ? customPrompt : aiInstruction).trim();
    if (!promptText) return;

    if (aiScope === 'project') {
      if (!project?._id) return;
      setIsAiProcessing(true);
      try {
        const res = await aiIterateProject({
          projectId: project._id,
          instruction: promptText,
          files: getCurrentFilesSnapshot(),
        });
        if (res.data?.usage) setAiUsage(res.data.usage);
        setAiProjectPlan({
          summary: res.data?.summary || 'Generated project updates',
          changes: res.data?.changes || [],
        });
        setAiInstruction('');
      } catch (err) {
        console.error(err);
        showToast(
          err.response?.data?.msg || err.response?.data?.message || 'Project AI iteration failed.',
          'error'
        );
      } finally {
        setIsAiProcessing(false);
      }
      return;
    }

    if (!selectedFile) return;
    setIsAiProcessing(true);
    try {
      const res = await aiEditCode({
        currentCode: editorContent,
        userInstruction: promptText,
        fileContext: selectedFile.path,
        language: getLanguageFromFilename(selectedFile.path),
      });
      if (res.data?.usage) setAiUsage(res.data.usage);
      if (res.data.updatedCode) {
        handleEditorChange(res.data.updatedCode);
        setAiInstruction('');
        showToast('Gemini applied your edit to this file.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast(
        err.response?.data?.msg || err.response?.data?.message || 'AI edit failed. Please try again.',
        'error'
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleApplyProjectAiChanges = (changes) => {
    const nextFlat = { ...flatFiles };
    if (selectedFile) {
      nextFlat[selectedFile.path] = {
        ...nextFlat[selectedFile.path],
        path: selectedFile.path,
        content: editorContent,
      };
    }

    let firstTouchedPath = null;
    for (const change of changes) {
      if (change.action === 'delete') {
        delete nextFlat[change.path];
      } else {
        nextFlat[change.path] = { path: change.path, content: change.content ?? '' };
        if (!firstTouchedPath) firstTouchedPath = change.path;
      }
    }

    const nextFilesArray = Object.values(nextFlat);
    setFlatFiles(nextFlat);
    setFileTree(buildFileTree(nextFilesArray));

    const targetPath =
      selectedFile && nextFlat[selectedFile.path]
        ? selectedFile.path
        : firstTouchedPath && nextFlat[firstTouchedPath]
        ? firstTouchedPath
        : nextFilesArray[0]?.path;

    if (targetPath && nextFlat[targetPath]) {
      setSelectedFile({ ...nextFlat[targetPath], name: targetPath.split('/').pop() });
      setEditorContent(nextFlat[targetPath].content ?? '');
    } else {
      setSelectedFile(null);
      setEditorContent('');
    }

    setDirtyPaths(new Set());
    setAiProjectPlan(null);
    showToast(`Applied ${changes.length} AI ${changes.length === 1 ? 'change' : 'changes'}.`, 'success');
  };

  const filteredFlatFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return [];
    return Object.values(flatFiles).filter((f) => f.path.toLowerCase().includes(q));
  }, [flatFiles, fileSearch]);

  const totalFiles = Object.keys(flatFiles).length;
  const stackMeta = getStackMeta(project?.framework || project?.language);
  const dbMeta = getDatabaseMeta(project?.database?.type);
  const stackColor = getStackColor(stackMeta.framework, mode);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', height: '80vh', alignItems: 'center', gap: 1.5 }}>
        <CircularProgress size={20} />
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem', color: t.textSecondary }}>
          Generating repository files…
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error" sx={{ mb: 2, maxWidth: 480 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => navigate('/dashboard')}>
          Back to projects
        </Button>
      </Box>
    );
  }

  const explorerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: t.bgCanvas,
      }}
    >
      <Box
        sx={{
          px: 1.75,
          py: 1.15,
          borderBottom: `1px solid ${t.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', letterSpacing: '0.07em', color: t.textMuted }}>
          EXPLORER
        </Typography>
        <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted }}>
          {totalFiles} files
        </Typography>
      </Box>

      <Box sx={{ p: 1.25, borderBottom: `1px solid ${t.borderSubtle}` }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Filter files…"
          value={fileSearch}
          onChange={(e) => setFileSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={13} strokeWidth={1.6} color={t.textMuted} />
              </InputAdornment>
            ),
            endAdornment: fileSearch ? (
              <InputAdornment position="end">
                <IconButton size="small" aria-label="Clear filter" onClick={() => setFileSearch('')} edge="end">
                  <X size={12} />
                </IconButton>
              </InputAdornment>
            ) : null,
            sx: { fontSize: '0.78rem', height: 32, fontFamily: FONT_MONO },
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        {fileSearch.trim() ? (
          filteredFlatFiles.length === 0 ? (
            <Typography sx={{ px: 2, py: 2, fontFamily: FONT_MONO, fontSize: '0.74rem', color: t.textMuted }}>
              No files match &ldquo;{fileSearch}&rdquo;
            </Typography>
          ) : (
            <List disablePadding dense sx={{ py: 0.5 }}>
              {filteredFlatFiles.map((file) => {
                const isSelected = file.path === selectedFile?.path;
                const isDirty = dirtyPaths.has(file.path);
                return (
                  <ListItemButton
                    key={file.path}
                    selected={isSelected}
                    onClick={() => handleFileSelect(file)}
                    sx={{
                      px: 1.75,
                      py: 0.6,
                      borderRadius: 0,
                      borderLeft: `2px solid ${isDirty || isSelected ? t.accent : 'transparent'}`,
                      backgroundColor: isSelected ? `${t.bgRaised} !important` : 'transparent',
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONT_MONO,
                        fontSize: '0.74rem',
                        color: isSelected ? t.textPrimary : t.textSecondary,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {file.path}
                    </Typography>
                  </ListItemButton>
                );
              })}
            </List>
          )
        ) : (
          <RepoFileTree
            nodes={fileTree}
            selectedPath={selectedFile?.path}
            onSelect={handleFileSelect}
            dirtyPaths={dirtyPaths}
            tokens={t}
          />
        )}
      </Box>
    </Box>
  );

  const aiInspectorContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: t.bgCanvas,
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.15,
          borderBottom: `1px solid ${t.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85 }}>
          <Sparkles size={14} strokeWidth={1.7} color={t.accentText} />
          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', letterSpacing: '0.07em', color: t.textPrimary }}>
            GEMINI AI
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {aiUsage && (
            <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted }}>
              {aiUsage.remaining}/{aiUsage.limit} left
            </Typography>
          )}
          {isNarrow && (
            <IconButton size="small" aria-label="Close AI panel" onClick={() => setAiPanelOpen(false)}>
              <X size={14} />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Scope Tabs */}
      <Box
        role="tablist"
        aria-label="AI edit scope"
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          borderBottom: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgBase,
        }}
      >
        {[
          { id: 'file', label: 'Current file' },
          { id: 'project', label: 'Whole project' },
        ].map((scope) => {
          const active = aiScope === scope.id;
          return (
            <Box
              key={scope.id}
              component="button"
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAiScope(scope.id)}
              sx={{
                appearance: 'none',
                py: 1.1,
                border: 'none',
                borderBottom: active ? `2px solid ${t.accent}` : '2px solid transparent',
                backgroundColor: active ? t.bgSurface : 'transparent',
                color: active ? t.textPrimary : t.textSecondary,
                fontFamily: FONT_MONO,
                fontSize: '0.7rem',
                fontWeight: active ? 600 : 400,
                cursor: 'pointer',
                transition: `color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
              }}
            >
              {scope.label}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ p: 2, flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary, lineHeight: 1.5 }}>
          {aiScope === 'file'
            ? selectedFile
              ? `Editing ${selectedFile.path}`
              : 'Select a file in the explorer to apply targeted edits.'
            : `Generate a multi-file change plan across all ${totalFiles} files in this repository.`}
        </Typography>

        <TextField
          multiline
          rows={4}
          fullWidth
          label="Instruction"
          placeholder={
            aiScope === 'file'
              ? 'e.g. Add Zod input validation and structured error responses'
              : 'e.g. Add JWT authentication middleware and protect write routes'
          }
          value={aiInstruction}
          onChange={(e) => setAiInstruction(e.target.value)}
          disabled={isAiProcessing || (aiScope === 'file' && !selectedFile)}
        />

        <Button
          variant="contained"
          fullWidth
          disabled={isAiProcessing || !aiInstruction.trim() || (aiScope === 'file' && !selectedFile)}
          onClick={() => handleAiEdit()}
          startIcon={isAiProcessing ? <CircularProgress size={14} color="inherit" /> : <Send size={14} strokeWidth={1.8} />}
        >
          {isAiProcessing ? 'Generating…' : aiScope === 'file' ? 'Apply to file' : 'Plan project changes'}
        </Button>

        <Box sx={{ pt: 1.5, borderTop: `1px solid ${t.borderSubtle}` }}>
          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.67rem', letterSpacing: '0.07em', color: t.textMuted, mb: 1 }}>
            QUICK PROMPTS
          </Typography>
          <Stack spacing={0.75}>
            {(aiScope === 'file' ? AI_QUICK_PROMPTS : AI_PROJECT_PROMPTS).map((prompt) => (
              <Box
                key={prompt}
                component="button"
                type="button"
                disabled={isAiProcessing || (aiScope === 'file' && !selectedFile)}
                onClick={() => handleAiEdit(prompt)}
                sx={{
                  appearance: 'none',
                  textAlign: 'left',
                  px: 1.25,
                  py: 0.9,
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgSurface,
                  color: t.textSecondary,
                  fontSize: '0.78rem',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                  '&:hover:not(:disabled)': {
                    borderColor: t.accent,
                    color: t.textPrimary,
                  },
                  '&:disabled': { opacity: 0.5, cursor: 'default' },
                }}
              >
                {prompt}
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: { xs: 'calc(100vh - 56px)', md: '100vh' },
        overflow: 'hidden',
        backgroundColor: t.bgBase,
      }}
    >
      <SEO title={project?.projectName || 'IDE Workspace'} description="Inspect and edit generated backend code." />

      {/* 48px Command Strip */}
      <Box
        sx={{
          minHeight: 48,
          px: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          borderBottom: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          {isMobile && (
            <IconButton
              aria-label="Toggle explorer"
              size="small"
              onClick={() => setMobileDrawerOpen(true)}
            >
              <PanelLeft size={17} strokeWidth={1.7} />
            </IconButton>
          )}
          <Tooltip title="Back to projects">
            <IconButton aria-label="Back to projects" size="small" component={Link} to="/dashboard">
              <ArrowLeft size={16} strokeWidth={1.7} />
            </IconButton>
          </Tooltip>
          <Box sx={{ width: '2px', height: 18, backgroundColor: stackColor, flexShrink: 0 }} />
          <Typography
            sx={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: t.textPrimary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {project?.projectName || 'Untitled'}
          </Typography>
          <Typography
            sx={{
              display: { xs: 'none', sm: 'inline' },
              fontFamily: FONT_MONO,
              fontSize: '0.7rem',
              color: t.textMuted,
              whiteSpace: 'nowrap',
            }}
          >
            {stackMeta.frameworkLabel} · {dbMeta.label}
          </Typography>
          {dirtyPaths.size > 0 && (
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.68rem',
                color: t.accentText,
                px: 0.75,
                py: 0.2,
                border: `1px solid ${t.accentBorder}`,
                whiteSpace: 'nowrap',
              }}
            >
              {dirtyPaths.size} unsaved
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          {unsavedChanges && !autoSave && (
            <Button
              size="small"
              variant="contained"
              disabled={validationErrors.length > 0}
              startIcon={<Save size={13} strokeWidth={2} />}
              onClick={handleManualSave}
              sx={{ mr: 0.5 }}
            >
              Save
            </Button>
          )}

          <Tooltip title="Version history">
            <IconButton aria-label="Version history" size="small" onClick={() => setHistoryOpen(true)}>
              <History size={16} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Share preview">
            <IconButton aria-label="Share preview" size="small" onClick={() => setShareOpen(true)}>
              <Share2 size={16} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
          <Tooltip title={project?.githubRepo?.fullName ? `Push update to ${project.githubRepo.fullName}` : 'Export to GitHub'}>
            <IconButton aria-label="Export to GitHub" size="small" onClick={() => setGithubOpen(true)}>
              <FolderGit2 size={16} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit blueprint">
            <IconButton aria-label="Edit blueprint" size="small" component={Link} to={`/project/${id}/edit`}>
              <Pencil size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download ZIP">
            <IconButton aria-label="Download ZIP" size="small" onClick={handleDownloadProject}>
              <Download size={16} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
          <Button
            size="small"
            variant={aiPanelOpen ? 'contained' : 'outlined'}
            startIcon={<Sparkles size={13} strokeWidth={1.8} />}
            onClick={() => setAiPanelOpen((v) => !v)}
            sx={{ ml: 0.5, minHeight: 30, px: 1.25 }}
          >
            AI
          </Button>
        </Box>
      </Box>

      {/* Main Split Panes */}
      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        {/* Left Explorer */}
        {!isMobile ? (
          <Box sx={{ width: 244, flexShrink: 0, borderRight: `1px solid ${t.borderDefault}` }}>
            {explorerContent}
          </Box>
        ) : (
          <Drawer
            open={mobileDrawerOpen}
            onClose={() => setMobileDrawerOpen(false)}
            PaperProps={{ sx: { width: 268 } }}
          >
            {explorerContent}
          </Drawer>
        )}

        {/* Center Editor */}
        <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* File Breadcrumb Bar */}
          <Box
            sx={{
              height: 36,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgSurface,
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.75rem',
                color: selectedFile ? t.textPrimary : t.textMuted,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {selectedFile?.path || 'No file selected'}
            </Typography>
            {selectedFile && (
              <Tooltip title="Download file">
                <IconButton aria-label="Download current file" size="small" onClick={handleDownloadFile}>
                  <FileDown size={14} strokeWidth={1.6} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          <Box sx={{ flexGrow: 1, minHeight: 0, backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }}>
            {selectedFile ? (
              <Editor
                height="100%"
                language={getLanguageFromFilename(selectedFile.path)}
                theme={isDark ? 'vs-dark' : 'light'}
                value={editorContent}
                onChange={handleEditorChange}
                onValidate={handleEditorValidation}
                onMount={(editor) => {
                  editorRef.current = editor;
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13.5,
                  fontFamily: FONT_MONO,
                  lineNumbersMinChars: 3,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                }}
              />
            ) : (
              <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', color: t.textMuted }}>
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem' }}>
                  Select a file to inspect
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        {/* Right AI Inspector */}
        {aiPanelOpen && !isNarrow && (
          <Box sx={{ width: 324, flexShrink: 0, borderLeft: `1px solid ${t.borderDefault}` }}>
            {aiInspectorContent}
          </Box>
        )}
        {isNarrow && (
          <Drawer
            anchor="right"
            open={aiPanelOpen}
            onClose={() => setAiPanelOpen(false)}
            PaperProps={{ sx: { width: { xs: '100%', sm: 340 } } }}
          >
            {aiInspectorContent}
          </Drawer>
        )}
      </Box>

      {/* 28px Status Bar */}
      <Box
        sx={{
          height: 28,
          px: 2,
          borderTop: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          fontFamily: FONT_MONO,
          fontSize: '0.68rem',
          color: t.textMuted,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <span>{selectedFile ? getLanguageFromFilename(selectedFile.path) : 'plaintext'}</span>
          {validationErrors.length > 0 ? (
            <Box
              component="button"
              type="button"
              onClick={() => handleNavigateToError(validationErrors[0])}
              sx={{
                appearance: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                p: 0,
                border: 'none',
                background: 'none',
                color: t.danger,
                fontFamily: FONT_MONO,
                fontSize: '0.68rem',
                cursor: 'pointer',
              }}
            >
              <AlertCircle size={12} />
              <span className="tabular-nums">{validationErrors.length} syntax errors</span>
            </Box>
          ) : (
            <span style={{ color: t.positive }}>0 errors</span>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <span>{autoSave ? 'Auto-save ON' : 'Manual save (Ctrl+S)'}</span>
          {aiUsage && (
            <span className="tabular-nums">
              AI {aiUsage.remaining}/{aiUsage.limit}
            </span>
          )}
        </Box>
      </Box>

      {/* Dialogs */}
      <VersionHistoryDialog
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        projectId={project?._id}
        onRestored={() => {
          loadProjectWorkspace();
          showToast('Blueprint version restored.', 'success');
        }}
      />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} projectId={project?._id} />
      <GitHubExportDialog
        open={githubOpen}
        onClose={() => setGithubOpen(false)}
        project={project}
        getCurrentFiles={getCurrentFilesSnapshot}
        onProjectUpdated={(githubRepo) =>
          setProject((prev) => (prev ? { ...prev, githubRepo } : prev))
        }
      />
      <ProjectAiReviewDialog
        open={Boolean(aiProjectPlan)}
        onClose={() => setAiProjectPlan(null)}
        plan={aiProjectPlan}
        onApply={handleApplyProjectAiChanges}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={2600}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ width: '100%' }}
        >
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
