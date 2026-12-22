import { useState, useEffect, useMemo, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  CircularProgress,
  IconButton,
  Button,
  Tooltip,
  TextField,
  InputAdornment,
  useMediaQuery,
  Drawer,
  Snackbar,
  Alert,
  useTheme,
} from '@mui/material';
import {
  Download,
  Search,
  PanelLeft,
  Copy,
  FileDown,
  Lock,
  Clock,
  Sun,
  Moon,
  Link2Off,
  X,
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { getSharedProject } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { buildFileTree, getLanguageFromFilename } from '../utils/fileTree';
import ColorModeContext from '../context/ColorModeContext';
import AuthContext from '../context/AuthContext';
import BrandMark from '../components/common/BrandMark';
import RepoFileTree from '../components/ide/RepoFileTree';
import SEO from '../components/SEO';
import { FONT_MONO, getStackColor } from '../theme/tokens';

const formatExpiry = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function SharedProject() {
  const { token } = useParams();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;
  const isDark = mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { toggleColorMode } = useContext(ColorModeContext);
  const { isAuthenticated } = useContext(AuthContext);

  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [expiresAt, setExpiresAt] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileSearch, setFileSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [loadedToken, setLoadedToken] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    getSharedProject(token)
      .then((res) => {
        if (!active) return;
        const loadedFiles = res.data?.files || [];
        setProject(res.data?.project || null);
        setFiles(loadedFiles);
        setExpiresAt(res.data?.expiresAt || null);
        setSelectedFile(loadedFiles[0] || null);
        setError('');
        setLoadedToken(token);
      })
      .catch((err) => {
        if (!active) return;
        setProject(null);
        setFiles([]);
        setSelectedFile(null);
        setError(err.response?.data?.message || 'This share link is invalid or has expired.');
        setLoadedToken(token);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const loading = loadedToken !== token;
  const fileTree = useMemo(() => buildFileTree(files), [files]);

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return [];
    return files.filter((f) => f.path.toLowerCase().includes(q));
  }, [files, fileSearch]);

  const handleDownloadZip = async () => {
    if (!project || files.length === 0) return;
    const zip = new JSZip();
    files.forEach((f) => zip.file(f.path, f.content ?? ''));
    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `${project.projectSlug || 'project'}.zip`);
    setToast('ZIP archive downloaded');
  };

  const handleCopyFile = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content ?? '');
      setToast(`Copied ${selectedFile.path}`);
    } catch {
      setToast('Clipboard permission denied');
    }
  };

  const handleDownloadFile = () => {
    if (!selectedFile) return;
    const blob = new Blob([selectedFile.content ?? ''], { type: 'text/plain' });
    saveAs(blob, selectedFile.path.split('/').pop() || 'file.txt');
  };

  if (loading) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, bgcolor: t.bgBase }}>
        <CircularProgress size={20} />
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem', color: t.textSecondary }}>
          Loading shared preview…
        </Typography>
      </Box>
    );
  }

  if (error || !project) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3, bgcolor: t.bgBase, textAlign: 'center' }}>
        <Link2Off size={28} strokeWidth={1.6} color={t.textMuted} style={{ marginBottom: 16 }} />
        <Typography variant="h5" sx={{ fontWeight: 600, color: t.textPrimary, mb: 1 }}>
          Share link unavailable
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, maxWidth: '42ch', mb: 3 }}>
          {error || 'This preview link has expired or been revoked.'}
        </Typography>
        <Button component={Link} to="/" variant="contained">
          Return to RKGN
        </Button>
      </Box>
    );
  }

  const stackMeta = getStackMeta(project.framework || project.language);
  const dbMeta = getDatabaseMeta(project.database?.type);
  const stackColor = getStackColor(stackMeta.framework, mode);

  const explorer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: t.bgCanvas }}>
      <Box sx={{ px: 1.75, py: 1.15, borderBottom: `1px solid ${t.borderSubtle}`, display: 'flex', justifyContent: 'space-between' }}>
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', letterSpacing: '0.07em', color: t.textMuted }}>
          EXPLORER
        </Typography>
        <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted }}>
          {files.length} files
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
          <List disablePadding dense sx={{ py: 0.5 }}>
            {filteredFiles.map((file) => (
              <ListItemButton
                key={file.path}
                selected={file.path === selectedFile?.path}
                onClick={() => {
                  setSelectedFile(file);
                  if (isMobile) setMobileDrawerOpen(false);
                }}
                sx={{ px: 1.75, py: 0.6, borderRadius: 0 }}
              >
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.74rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.path}
                </Typography>
              </ListItemButton>
            ))}
          </List>
        ) : (
          <RepoFileTree
            nodes={fileTree}
            selectedPath={selectedFile?.path}
            onSelect={(item) => {
              setSelectedFile(item);
              if (isMobile) setMobileDrawerOpen(false);
            }}
            tokens={t}
          />
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: t.bgBase }}>
      <SEO title={`${project.projectName} (Shared Preview)`} description="Read-only preview of a generated RKGN backend repository." />

      <Box
        sx={{
          minHeight: 50,
          px: 2,
          borderBottom: `1px solid ${t.borderDefault}`,
          bgcolor: t.bgCanvas,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          {isMobile && (
            <IconButton aria-label="Toggle explorer" size="small" onClick={() => setMobileDrawerOpen(true)}>
              <PanelLeft size={17} strokeWidth={1.7} />
            </IconButton>
          )}
          <Box component={Link} to="/" sx={{ textDecoration: 'none', display: { xs: 'none', sm: 'inline-flex' } }}>
            <BrandMark size={18} color={t.textPrimary} showWordmark={false} />
          </Box>
          <Box sx={{ width: '2px', height: 18, bgcolor: stackColor, flexShrink: 0 }} />
          <Typography sx={{ fontSize: '0.88rem', fontWeight: 600, color: t.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {project.projectName}
          </Typography>
          <Box
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              alignItems: 'center',
              gap: 0.5,
              px: 0.85,
              py: 0.25,
              border: `1px dashed ${t.borderDefault}`,
              fontFamily: FONT_MONO,
              fontSize: '0.67rem',
              color: t.textSecondary,
            }}
          >
            <Lock size={11} />
            <span>READ ONLY</span>
          </Box>
          <Typography sx={{ display: { xs: 'none', md: 'inline' }, fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}>
            {stackMeta.frameworkLabel} · {dbMeta.label}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
          {expiresAt && (
            <Typography sx={{ display: { xs: 'none', lg: 'inline-flex' }, alignItems: 'center', gap: 0.5, fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted, mr: 0.5 }}>
              <Clock size={12} />
              Expires {formatExpiry(expiresAt)}
            </Typography>
          )}
          <IconButton aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} size="small" onClick={toggleColorMode}>
            {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </IconButton>
          <Button size="small" variant="outlined" startIcon={<Download size={13} />} onClick={handleDownloadZip}>
            ZIP
          </Button>
          <Button component={Link} to={isAuthenticated ? '/dashboard' : '/signup'} size="small" variant="contained">
            {isAuthenticated ? 'Dashboard' : 'Build yours'}
          </Button>
        </Box>
      </Box>

      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        {!isMobile ? (
          <Box sx={{ width: 250, flexShrink: 0, borderRight: `1px solid ${t.borderDefault}` }}>{explorer}</Box>
        ) : (
          <Drawer open={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} PaperProps={{ sx: { width: 268 } }}>
            {explorer}
          </Drawer>
        )}

        <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              height: 36,
              px: 2,
              borderBottom: `1px solid ${t.borderSubtle}`,
              bgcolor: t.bgSurface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.75rem', color: t.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedFile?.path || 'No file selected'}
            </Typography>
            {selectedFile && (
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Tooltip title="Copy file">
                  <IconButton aria-label="Copy file" size="small" onClick={handleCopyFile}>
                    <Copy size={14} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download file">
                  <IconButton aria-label="Download file" size="small" onClick={handleDownloadFile}>
                    <FileDown size={14} />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </Box>

          <Box sx={{ flexGrow: 1, minHeight: 0, bgcolor: isDark ? '#1E1E1E' : '#FFFFFF' }}>
            {selectedFile ? (
              <Editor
                height="100%"
                language={getLanguageFromFilename(selectedFile.path)}
                theme={isDark ? 'vs-dark' : 'light'}
                value={selectedFile.content ?? ''}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13.5,
                  fontFamily: FONT_MONO,
                  lineNumbersMinChars: 3,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            ) : null}
          </Box>
        </Box>
      </Box>

      <Snackbar open={Boolean(toast)} autoHideDuration={2200} onClose={() => setToast('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" onClose={() => setToast('')}>
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}
