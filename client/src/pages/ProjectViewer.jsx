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
  Collapse,
  Snackbar,
  Tooltip,
  TextField,
  InputAdornment,
  useMediaQuery,
  Drawer,
  useTheme,
  Stack,
} from '@mui/material';
import {
  Folder,
  FolderOpen,
  FileCode2,
  ArrowLeft,
  Download,
  ChevronRight,
  ChevronDown,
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
import { buildFileTree, sortFileNodes, getLanguageFromFilename } from '../utils/fileTree';
import { FONT_MONO, EASE_STANDARD } from '../theme/tokens';
import Swal from 'sweetalert2';
import SEO from '../components/SEO';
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

function FileTreeItem({ item, onSelect, selectedPath, depth = 0, tokens }) {
  const [open, setOpen] = useState(depth < 1);
  const children = useMemo(() => sortFileNodes(item.children), [item.children]);
  const hasChildren = children.length > 0;
  const isSelected = item.path === selectedPath;

  const handleClick = () => {
    if (item.type === 'folder') {
      setOpen((prev) => !prev);
    } else {
      onSelect(item);
    }
  };

  return (
    <>
      <ListItemButton
        selected={isSelected}
        onClick={handleClick}
        sx={{
          pl: `${10 + depth * 14}px`,
          pr: 1.25,
          py: 0.45,
          minHeight: 30,
          borderRadius: '6px',
          mx: 0.75,
          mb: 0.25,
          color: isSelected ? tokens.textPrimary : tokens.textSecondary,
          backgroundColor: isSelected ? `${tokens.accentSubtle} !important` : 'transparent',
          '&:hover': {
            backgroundColor: isSelected ? tokens.accentSubtle : tokens.bgRaised,
            color: tokens.textPrimary,
          },
        }}
      >
        <Box
          sx={{
            width: 14,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 0.5,
            color: tokens.textMuted,
            flexShrink: 0,
          }}
        >
          {item.type === 'folder' &&
            (open ? <ChevronDown size={13} strokeWidth={1.7} /> : <ChevronRight size={13} strokeWidth={1.7} />)}
        </Box>
        <Box
          sx={{
            width: 16,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 0.85,
            color: item.type === 'folder' ? tokens.accentText : isSelected ? tokens.accentText : tokens.textMuted,
            flexShrink: 0,
          }}
        >
          {item.type === 'folder' ? (
            open ? <FolderOpen size={14} strokeWidth={1.6} /> : <Folder size={14} strokeWidth={1.6} />
          ) : (
            <FileCode2 size={14} strokeWidth={1.6} />
          )}
        </Box>
        <Typography
          sx={{
            fontFamily: FONT_MONO,
            fontSize: '0.78rem',
            fontWeight: isSelected ? 500 : 400,
            color: 'inherit',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.name}
        </Typography>
      </ListItemButton>
      {hasChildren && (
        <Collapse in={open} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {children.map((child) => (
              <FileTreeItem
                key={child.path}
                item={child}
                onSelect={onSelect}
                selectedPath={selectedPath}
                depth={depth + 1}
                tokens={tokens}
              />
            ))}
          </List>
        </Collapse>
      )}
    </>
  );
}

export default function ProjectViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [project, setProject] = useState(null);
  const [fileTree, setFileTree] = useState({});
  const [flatFiles, setFlatFiles] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [editorContent, setEditorContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoSave, setAutoSave] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [aiScope, setAiScope] = useState('file');
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiUsage, setAiUsage] = useState(null);
  const [aiProjectPlan, setAiProjectPlan] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [githubOpen, setGithubOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [fileSearch, setFileSearch] = useState('');
  const [snackbarMessage, setSnackbarMessage] = useState('Changes saved locally');

  const editorRef = useRef(null);

  const swalTheme = {
    background: t.bgSurface,
    color: t.textPrimary,
    customClass: { popup: 'rkgn-swal' },
  };

  const loadProjectWorkspace = useCallback(async () => {
    if (!id) return;
    try {
      const [projectRes, filesRes] = await Promise.all([
        getProject(id),
        getProjectPreview(id),
      ]);

      setProject(projectRes.data);
      const tree = buildFileTree(filesRes.data);
      setFileTree(tree);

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
      setUnsavedChanges(false);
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

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!autoSave && unsavedChanges && validationErrors.length === 0 && selectedFile) {
          setFlatFiles((prev) => ({
            ...prev,
            [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent },
          }));
          setUnsavedChanges(false);
          setSnackbarMessage('Changes saved locally');
          setSnackbarOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [autoSave, unsavedChanges, validationErrors.length, selectedFile, editorContent]);

  const handleFileSelect = (fileItem) => {
    if (selectedFile) {
      setFlatFiles((prev) => ({
        ...prev,
        [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent },
      }));
    }

    setSelectedFile(fileItem);
    const currentFileState = flatFiles[fileItem.path] || fileItem;
    setEditorContent(currentFileState.content);
    setUnsavedChanges(false);
    setValidationErrors([]);
  };

  const handleEditorChange = (value) => {
    const nextValue = value ?? '';
    setEditorContent(nextValue);
    if (autoSave && selectedFile) {
      setFlatFiles((prev) => ({
        ...prev,
        [selectedFile.path]: { ...prev[selectedFile.path], content: nextValue },
      }));
    } else {
      setUnsavedChanges(true);
    }
  };

  const handleManualSave = () => {
    if (!selectedFile) return;
    setFlatFiles((prev) => ({
      ...prev,
      [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent },
    }));
    setUnsavedChanges(false);
    setSnackbarMessage('Changes saved locally');
    setSnackbarOpen(true);
  };

  const handleEditorValidation = (markers) => {
    const errors = markers.filter((m) => m.severity === 8);
    setValidationErrors(errors);
  };

  const handleDownloadFile = () => {
    if (!selectedFile) return;
    const blob = new Blob([editorContent], { type: 'text/plain' });
    const filename = selectedFile.name || selectedFile.path.split('/').pop() || 'file.txt';
    saveAs(blob, filename);
  };

  const handleDownloadProject = async () => {
    if (!project) return;

    try {
      const filesToZip = { ...flatFiles };
      if (selectedFile) {
        filesToZip[selectedFile.path] = {
          ...filesToZip[selectedFile.path],
          path: selectedFile.path,
          content: editorContent,
        };
      }

      const zip = new JSZip();
      Object.values(filesToZip).forEach((file) => {
        zip.file(file.path, file.content);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${project.projectSlug || 'project'}.zip`);

      Swal.fire({
        ...swalTheme,
        icon: 'success',
        title: 'Archive exported',
        text: 'Project ZIP downloaded with your current edits.',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'Export failed',
        text: 'Could not package the ZIP archive.',
      });
    }
  };

  const handleNavigateToError = (marker) => {
    if (editorRef.current) {
      editorRef.current.revealPosition({
        lineNumber: marker.startLineNumber,
        column: marker.startColumn,
      });
      editorRef.current.setPosition({
        lineNumber: marker.startLineNumber,
        column: marker.startColumn,
      });
      editorRef.current.focus();
    }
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
        const msg = err.response?.data?.msg || err.response?.data?.message || 'Could not process the project-wide AI instruction.';
        Swal.fire({
          ...swalTheme,
          icon: 'error',
          title: 'Project AI iteration failed',
          text: msg,
        });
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
        Swal.fire({
          ...swalTheme,
          icon: 'success',
          title: 'File updated',
          text: 'Gemini applied your requested edit to this file.',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.msg || err.response?.data?.message || 'Could not process the edit instruction. Please try again.';
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'AI edit failed',
        text: msg,
      });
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
        nextFlat[change.path] = {
          path: change.path,
          content: change.content ?? '',
        };
        if (!firstTouchedPath) firstTouchedPath = change.path;
      }
    }

    const nextFilesArray = Object.values(nextFlat);
    setFlatFiles(nextFlat);
    setFileTree(buildFileTree(nextFilesArray));

    const targetPath = (selectedFile && nextFlat[selectedFile.path])
      ? selectedFile.path
      : (firstTouchedPath && nextFlat[firstTouchedPath])
        ? firstTouchedPath
        : nextFilesArray[0]?.path;

    if (targetPath && nextFlat[targetPath]) {
      setSelectedFile({
        ...nextFlat[targetPath],
        name: targetPath.split('/').pop(),
      });
      setEditorContent(nextFlat[targetPath].content ?? '');
    } else {
      setSelectedFile(null);
      setEditorContent('');
    }

    setUnsavedChanges(false);
    setAiProjectPlan(null);
    setSnackbarMessage(`Applied ${changes.length} AI ${changes.length === 1 ? 'change' : 'changes'}`);
    setSnackbarOpen(true);
  };

  const filteredFlatFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return [];
    return Object.values(flatFiles).filter((f) => f.path.toLowerCase().includes(q));
  }, [flatFiles, fileSearch]);

  const totalFiles = Object.keys(flatFiles).length;
  const stackMeta = getStackMeta(project?.framework || project?.language);
  const dbMeta = getDatabaseMeta(project?.database?.type);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', height: '80vh', alignItems: 'center', gap: 1.5 }}>
        <CircularProgress size={24} />
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Generating repository files...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography sx={{ color: t.danger, mb: 2 }}>{error}</Typography>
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
          py: 1.25,
          borderBottom: `1px solid ${t.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: t.textPrimary }}>
          Explorer
        </Typography>
        <Typography
          className="tabular-nums"
          sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}
        >
          {totalFiles} files
        </Typography>
      </Box>

      <Box sx={{ p: 1.25, borderBottom: `1px solid ${t.borderSubtle}` }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Filter files"
          value={fileSearch}
          onChange={(e) => setFileSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={13} strokeWidth={1.6} color={t.textMuted} />
              </InputAdornment>
            ),
            sx: {
              fontSize: '0.8rem',
              height: 32,
              backgroundColor: t.bgSurface,
            },
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 1 }}>
        {fileSearch.trim() ? (
          filteredFlatFiles.length === 0 ? (
            <Typography sx={{ px: 2, py: 2, fontSize: '0.78rem', color: t.textMuted }}>
              No files match &ldquo;{fileSearch}&rdquo;
            </Typography>
          ) : (
            <List component="nav" dense disablePadding>
              {filteredFlatFiles.map((file) => {
                const isSelected = file.path === selectedFile?.path;
                return (
                  <ListItemButton
                    key={file.path}
                    selected={isSelected}
                    onClick={() => {
                      handleFileSelect({
                        ...file,
                        name: file.path.split('/').pop(),
                      });
                      setMobileDrawerOpen(false);
                    }}
                    sx={{
                      mx: 0.75,
                      mb: 0.25,
                      py: 0.5,
                      px: 1.25,
                      borderRadius: '6px',
                      backgroundColor: isSelected ? `${t.accentSubtle} !important` : 'transparent',
                    }}
                  >
                    <FileCode2
                      size={13}
                      strokeWidth={1.6}
                      color={isSelected ? t.accentText : t.textMuted}
                      style={{ marginRight: 8, flexShrink: 0 }}
                    />
                    <Typography
                      sx={{
                        fontFamily: FONT_MONO,
                        fontSize: '0.75rem',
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
          <List component="nav" dense disablePadding>
            {sortFileNodes(fileTree).map((item) => (
              <FileTreeItem
                key={item.path}
                item={item}
                onSelect={(file) => {
                  handleFileSelect(file);
                  setMobileDrawerOpen(false);
                }}
                selectedPath={selectedFile?.path}
                tokens={t}
              />
            ))}
          </List>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        height: { xs: 'calc(100vh - 56px)', md: '100vh' },
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: t.bgBase,
        overflow: 'hidden',
      }}
    >
      <SEO title={project?.projectName || 'IDE'} description="Inspect and edit generated project files." />

      <Box
        sx={{
          minHeight: 54,
          px: 2,
          py: 1,
          borderBottom: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgSurface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Tooltip title="Back to projects">
            <IconButton size="small" aria-label="Back to projects" onClick={() => navigate('/dashboard')}>
              <ArrowLeft size={16} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>

          {isMobile && (
            <Tooltip title="Toggle file explorer">
              <IconButton
                size="small"
                aria-label="Toggle file explorer"
                onClick={() => setMobileDrawerOpen((prev) => !prev)}
              >
                <PanelLeft size={16} strokeWidth={1.6} />
              </IconButton>
            </Tooltip>
          )}

          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Typography
                sx={{
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  color: t.textPrimary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {project?.projectName}
              </Typography>
              <Typography
                sx={{
                  display: { xs: 'none', sm: 'inline-block' },
                  fontFamily: FONT_MONO,
                  fontSize: '0.7rem',
                  color: t.accentText,
                  px: 0.9,
                  py: 0.2,
                  borderRadius: '4px',
                  backgroundColor: t.accentSubtle,
                  border: `1px solid ${t.accentBorder}`,
                }}
              >
                {stackMeta.frameworkLabel} · {dbMeta.label}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          <Typography
            sx={{
              display: { xs: 'none', lg: 'inline-flex' },
              alignItems: 'center',
              gap: 0.75,
              fontFamily: FONT_MONO,
              fontSize: '0.72rem',
              color: t.textMuted,
              mr: 1,
            }}
          >
            <Box
              component="span"
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: autoSave ? t.positive : t.textMuted,
              }}
            />
            {autoSave ? 'Auto-save on' : 'Manual save'}
          </Typography>

          <Tooltip title="Version history">
            <IconButton
              size="small"
              aria-label="Version history"
              onClick={() => setHistoryOpen(true)}
            >
              <History size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Share read-only preview">
            <IconButton
              size="small"
              aria-label="Share read-only preview"
              onClick={() => setShareOpen(true)}
            >
              <Share2 size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Edit project configuration">
            <IconButton
              component={Link}
              to={`/project/${id}/edit`}
              size="small"
              aria-label="Edit project configuration"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <Pencil size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Push to GitHub">
            <IconButton
              size="small"
              aria-label="Push to GitHub"
              onClick={() => setGithubOpen(true)}
              sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
            >
              <FolderGit2 size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>

          <Button
            startIcon={<FolderGit2 size={14} strokeWidth={1.7} />}
            variant="outlined"
            size="small"
            onClick={() => setGithubOpen(true)}
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            Push to GitHub
          </Button>

          <Button
            startIcon={<Download size={15} strokeWidth={1.7} />}
            variant="contained"
            size="small"
            onClick={handleDownloadProject}
          >
            {isMobile ? 'ZIP' : 'Export ZIP'}
          </Button>
        </Stack>
      </Box>

      {isMobile && (
        <Drawer
          anchor="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 272 },
          }}
        >
          {explorerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            width: 260,
            flexShrink: 0,
            borderRight: `1px solid ${t.borderSubtle}`,
            height: '100%',
            overflow: 'hidden',
          }}
        >
          {explorerContent}
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            backgroundColor: t.bgBase,
          }}
        >
          {selectedFile ? (
            <>
              <Box
                sx={{
                  minHeight: 42,
                  px: 2,
                  borderBottom: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgCanvas,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  flexShrink: 0,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                  <FileCode2 size={14} strokeWidth={1.6} color={t.accentText} style={{ flexShrink: 0 }} />
                  <Typography
                    sx={{
                      fontFamily: FONT_MONO,
                      fontSize: '0.78rem',
                      color: t.textPrimary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {selectedFile.path}
                  </Typography>
                  {unsavedChanges && !autoSave && (
                    <Tooltip title="Unsaved local changes">
                      <Box
                        component="span"
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          bgcolor: t.warning,
                          flexShrink: 0,
                        }}
                      />
                    </Tooltip>
                  )}
                  {validationErrors.length > 0 && (
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 0.9,
                        py: 0.2,
                        borderRadius: '4px',
                        bgcolor: t.dangerSubtle,
                        color: t.danger,
                        fontFamily: FONT_MONO,
                        fontSize: '0.7rem',
                        flexShrink: 0,
                      }}
                    >
                      <AlertCircle size={12} strokeWidth={1.8} />
                      <span>
                        {validationErrors.length} {validationErrors.length === 1 ? 'error' : 'errors'}
                      </span>
                    </Box>
                  )}
                </Box>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                  {!autoSave && (
                    <Tooltip
                      title={
                        validationErrors.length > 0
                          ? 'Resolve syntax errors before saving'
                          : 'Save changes locally (Ctrl+S)'
                      }
                    >
                      <span>
                        <Button
                          size="small"
                          startIcon={<Save size={13} strokeWidth={1.7} />}
                          onClick={handleManualSave}
                          variant={unsavedChanges ? 'contained' : 'outlined'}
                          disabled={!unsavedChanges || validationErrors.length > 0}
                          sx={{ minHeight: 28, py: 0.25, px: 1.25, fontSize: '0.75rem' }}
                        >
                          Save
                        </Button>
                      </span>
                    </Tooltip>
                  )}
                  <Tooltip title="Download this file">
                    <IconButton size="small" aria-label="Download active file" onClick={handleDownloadFile}>
                      <FileDown size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>

              <Box sx={{ flexGrow: 1, minHeight: 0, position: 'relative' }}>
                <Editor
                  height="100%"
                  language={getLanguageFromFilename(selectedFile.path)}
                  value={editorContent}
                  theme={isDark ? 'vs-dark' : 'vs'}
                  onChange={handleEditorChange}
                  onValidate={handleEditorValidation}
                  onMount={(editor) => {
                    editorRef.current = editor;
                  }}
                  options={{
                    minimap: { enabled: !isMobile },
                    fontSize: 13.5,
                    fontFamily: FONT_MONO,
                    lineHeight: 22,
                    padding: { top: 14, bottom: 14 },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    readOnly: false,
                    renderLineHighlight: 'line',
                  }}
                />

                {isAiProcessing && (
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      bgcolor: isDark ? 'rgba(11, 13, 16, 0.82)' : 'rgba(248, 249, 251, 0.85)',
                      backdropFilter: 'blur(4px)',
                      zIndex: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1.25,
                    }}
                  >
                    <CircularProgress size={28} />
                    <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary }}>
                      {aiScope === 'project'
                        ? 'Iterating across project files with Gemini'
                        : `Applying Gemini edit to ${selectedFile.name || selectedFile.path.split('/').pop()}`}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary }}>
                      {aiScope === 'project'
                        ? 'Analyzing blueprint and preparing a multi-file change plan'
                        : 'Reviewing file context and rewriting code'}
                    </Typography>
                  </Box>
                )}
              </Box>

              {validationErrors.length > 0 && (
                <Box
                  sx={{
                    maxHeight: 140,
                    overflowY: 'auto',
                    borderTop: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgCanvas,
                    flexShrink: 0,
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 0.75,
                      borderBottom: `1px solid ${t.borderSubtle}`,
                      backgroundColor: t.dangerSubtle,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      position: 'sticky',
                      top: 0,
                      zIndex: 1,
                    }}
                  >
                    <AlertCircle size={13} strokeWidth={1.8} color={t.danger} />
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', fontWeight: 500, color: t.danger }}>
                      Problems ({validationErrors.length})
                    </Typography>
                  </Box>
                  <List dense disablePadding>
                    {validationErrors.map((errItem, index) => (
                      <ListItemButton
                        key={`${errItem.startLineNumber}-${errItem.startColumn}-${index}`}
                        onClick={() => handleNavigateToError(errItem)}
                        sx={{
                          px: 2,
                          py: 0.5,
                          borderBottom: `1px solid ${t.borderSubtle}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 2,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '0.78rem',
                            color: t.textPrimary,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {errItem.message}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: FONT_MONO,
                            fontSize: '0.72rem',
                            color: t.textMuted,
                            flexShrink: 0,
                          }}
                        >
                          Ln {errItem.startLineNumber}, Col {errItem.startColumn}
                        </Typography>
                      </ListItemButton>
                    ))}
                  </List>
                </Box>
              )}

              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderTop: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgSurface,
                  flexShrink: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: '2px',
                        borderRadius: '6px',
                        backgroundColor: t.bgCanvas,
                        border: `1px solid ${t.borderSubtle}`,
                        mr: 0.75,
                      }}
                    >
                      {[
                        { id: 'file', label: 'Current file' },
                        { id: 'project', label: 'Whole project' },
                      ].map((modeOption) => {
                        const active = aiScope === modeOption.id;
                        return (
                          <Box
                            key={modeOption.id}
                            component="button"
                            type="button"
                            onClick={() => setAiScope(modeOption.id)}
                            sx={{
                              appearance: 'none',
                              border: 'none',
                              borderRadius: '4px',
                              px: 1,
                              py: 0.3,
                              fontFamily: 'inherit',
                              fontSize: '0.72rem',
                              fontWeight: active ? 500 : 400,
                              cursor: 'pointer',
                              backgroundColor: active ? t.accentSubtle : 'transparent',
                              color: active ? t.accentText : t.textSecondary,
                              transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                            }}
                          >
                            {modeOption.label}
                          </Box>
                        );
                      })}
                    </Box>

                    {!aiInstruction && !isAiProcessing && (
                      <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.65 }}>
                        {(aiScope === 'project' ? AI_PROJECT_PROMPTS : AI_QUICK_PROMPTS).map((suggestion) => (
                          <Box
                            key={suggestion}
                            component="button"
                            type="button"
                            onClick={() => setAiInstruction(suggestion)}
                            sx={{
                              appearance: 'none',
                              border: `1px solid ${t.borderSubtle}`,
                              backgroundColor: t.bgRaised,
                              color: t.textSecondary,
                              borderRadius: '5px',
                              px: 1,
                              py: 0.3,
                              fontFamily: 'inherit',
                              fontSize: '0.72rem',
                              cursor: 'pointer',
                              transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                              '&:hover': {
                                borderColor: t.borderDefault,
                                color: t.textPrimary,
                              },
                            }}
                          >
                            {suggestion}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>

                  {aiUsage && (
                    <Typography
                      className="tabular-nums"
                      sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}
                    >
                      AI quota: {aiUsage.remaining}/{aiUsage.limit} left today
                    </Typography>
                  )}
                </Box>

                <TextField
                  fullWidth
                  size="small"
                  placeholder={
                    aiScope === 'project'
                      ? 'Ask Gemini to iterate across the whole project (e.g. "Add JWT auth and roles")...'
                      : `Ask Gemini to edit ${selectedFile.path.split('/').pop()}...`
                  }
                  value={aiInstruction}
                  onChange={(e) => setAiInstruction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !isAiProcessing) {
                      e.preventDefault();
                      handleAiEdit();
                    }
                  }}
                  disabled={isAiProcessing || (aiScope === 'file' && !selectedFile)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Sparkles size={15} strokeWidth={1.6} color={t.accentText} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="Send AI instruction"
                          onClick={() => handleAiEdit()}
                          disabled={!aiInstruction.trim() || isAiProcessing}
                          edge="end"
                          size="small"
                          sx={{
                            color: aiInstruction.trim() ? t.accentText : t.textMuted,
                          }}
                        >
                          {isAiProcessing ? (
                            <CircularProgress size={16} color="inherit" />
                          ) : (
                            <Send size={15} strokeWidth={1.7} />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </>
          ) : (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: t.textSecondary,
              }}
            >
              <Typography sx={{ fontSize: '0.875rem' }}>
                Select a file from the explorer to inspect its code.
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <VersionHistoryDialog
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        projectId={project?._id}
        onRestored={async () => {
          await loadProjectWorkspace();
          setSnackbarMessage('Project restored from snapshot');
          setSnackbarOpen(true);
        }}
      />

      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        projectId={project?._id}
      />

      <GitHubExportDialog
        open={githubOpen}
        onClose={() => setGithubOpen(false)}
        project={project}
        getCurrentFiles={getCurrentFilesSnapshot}
      />

      {aiProjectPlan && (
        <ProjectAiReviewDialog
          open
          onClose={() => setAiProjectPlan(null)}
          plan={aiProjectPlan}
          onApply={handleApplyProjectAiChanges}
        />
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2200}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </Box>
  );
}
