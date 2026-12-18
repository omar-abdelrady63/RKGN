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
  Collapse,
  Tooltip,
  TextField,
  InputAdornment,
  useMediaQuery,
  Drawer,
  Stack,
  Snackbar,
  useTheme,
} from '@mui/material';
import {
  Folder,
  FolderOpen,
  FileCode2,
  Download,
  ChevronRight,
  ChevronDown,
  Search,
  PanelLeft,
  Copy,
  FileDown,
  Lock,
  Clock,
  Sun,
  Moon,
  Link2Off,
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { getSharedProject } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { buildFileTree, sortFileNodes, getLanguageFromFilename } from '../utils/fileTree';
import ColorModeContext from '../context/ColorModeContext';
import AuthContext from '../context/AuthContext';
import BrandMark from '../components/common/BrandMark';
import SEO from '../components/SEO';
import { FONT_MONO } from '../theme/tokens';

function ReadOnlyTreeItem({ item, onSelect, selectedPath, depth = 0, tokens }) {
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
              <ReadOnlyTreeItem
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
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { mode, toggleColorMode } = useContext(ColorModeContext);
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
        const msg = err.response?.data?.message || 'This share link is invalid or has expired.';
        setProject(null);
        setFiles([]);
        setSelectedFile(null);
        setError(msg);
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
    const name = selectedFile.path.split('/').pop() || 'file.txt';
    saveAs(blob, name);
  };

  if (loading) {
    return (
      <Box
        sx={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
          backgroundColor: t.bgBase,
        }}
      >
        <CircularProgress size={24} />
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Loading shared preview...
        </Typography>
      </Box>
    );
  }

  if (error || !project) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: t.bgBase,
          px: 2,
        }}
      >
        <SEO title="Share unavailable" description="Shared project preview link is unavailable or expired." />
        <Box
          sx={{
            maxWidth: 440,
            width: '100%',
            p: 4,
            borderRadius: '14px',
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderSubtle}`,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '10px',
              backgroundColor: t.bgRaised,
              border: `1px solid ${t.borderSubtle}`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: t.textMuted,
              mb: 2,
            }}
          >
            <Link2Off size={20} strokeWidth={1.6} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.75 }}>
            Preview link unavailable
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, mb: 3, lineHeight: 1.55 }}>
            {error || 'This read-only preview link has expired or been revoked by its owner.'}
          </Typography>
          <Stack direction="row" spacing={1.25} justifyContent="center">
            <Button component={Link} to="/" variant="outlined" size="small">
              Home
            </Button>
            <Button component={Link} to="/templates" variant="contained" size="small">
              Browse templates
            </Button>
          </Stack>
        </Box>
      </Box>
    );
  }

  const stackMeta = getStackMeta(project.framework || project.language);
  const dbMeta = getDatabaseMeta(project.database?.type);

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
        <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}>
          {files.length} files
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
            sx: { fontSize: '0.8rem', height: 32, backgroundColor: t.bgSurface },
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 1 }}>
        {fileSearch.trim() ? (
          filteredFiles.length === 0 ? (
            <Typography sx={{ px: 2, py: 2, fontSize: '0.78rem', color: t.textMuted }}>
              No files match &ldquo;{fileSearch}&rdquo;
            </Typography>
          ) : (
            <List component="nav" dense disablePadding>
              {filteredFiles.map((file) => {
                const isSelected = file.path === selectedFile?.path;
                return (
                  <ListItemButton
                    key={file.path}
                    selected={isSelected}
                    onClick={() => {
                      setSelectedFile(file);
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
              <ReadOnlyTreeItem
                key={item.path}
                item={item}
                onSelect={(file) => {
                  setSelectedFile(file);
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
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: t.bgBase,
        overflow: 'hidden',
      }}
    >
      <SEO title={`${project.projectName} (Shared preview)`} description={project.description || 'Read-only shared RKGN blueprint.'} />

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
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Box component={Link} to="/" sx={{ textDecoration: 'none', display: 'inline-flex', flexShrink: 0 }}>
            <BrandMark size={20} color={t.textPrimary} />
          </Box>

          {isMobile && (
            <Tooltip title="Toggle file explorer">
              <IconButton size="small" onClick={() => setMobileDrawerOpen((prev) => !prev)}>
                <PanelLeft size={16} strokeWidth={1.6} />
              </IconButton>
            </Tooltip>
          )}

          <Box sx={{ width: 1, height: 18, bgcolor: t.borderSubtle, display: { xs: 'none', sm: 'block' } }} />

          <Typography
            sx={{
              fontSize: '0.92rem',
              fontWeight: 500,
              color: t.textPrimary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {project.projectName}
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
              flexShrink: 0,
            }}
          >
            {stackMeta.frameworkLabel} · {dbMeta.label}
          </Typography>

          <Box
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              alignItems: 'center',
              gap: 0.5,
              px: 0.9,
              py: 0.2,
              borderRadius: '4px',
              backgroundColor: t.bgRaised,
              border: `1px solid ${t.borderSubtle}`,
              color: t.textSecondary,
              fontFamily: FONT_MONO,
              fontSize: '0.7rem',
              flexShrink: 0,
            }}
          >
            <Lock size={11} strokeWidth={1.8} />
            <span>Read-only</span>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          {expiresAt && (
            <Box
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                alignItems: 'center',
                gap: 0.6,
                fontFamily: FONT_MONO,
                fontSize: '0.7rem',
                color: t.textMuted,
                mr: 0.5,
              }}
            >
              <Clock size={12} strokeWidth={1.7} />
              <span>Expires {formatExpiry(expiresAt)}</span>
            </Box>
          )}

          <Tooltip title="Toggle color theme">
            <IconButton size="small" onClick={toggleColorMode}>
              {mode === 'dark' ? <Sun size={15} strokeWidth={1.6} /> : <Moon size={15} strokeWidth={1.6} />}
            </IconButton>
          </Tooltip>

          <Button
            component={Link}
            to={isAuthenticated ? '/dashboard' : '/signup'}
            variant="outlined"
            size="small"
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            {isAuthenticated ? 'Dashboard' : 'Build your own'}
          </Button>

          <Button
            startIcon={<Download size={14} strokeWidth={1.7} />}
            variant="contained"
            size="small"
            onClick={handleDownloadZip}
          >
            {isMobile ? 'ZIP' : 'Download ZIP'}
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

        <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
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
                </Box>

                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Tooltip title="Copy file contents">
                    <IconButton size="small" aria-label="Copy file" onClick={handleCopyFile}>
                      <Copy size={14} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Download this file">
                    <IconButton size="small" aria-label="Download file" onClick={handleDownloadFile}>
                      <FileDown size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>

              <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                <Editor
                  height="100%"
                  language={getLanguageFromFilename(selectedFile.path)}
                  value={selectedFile.content ?? ''}
                  theme={isDark ? 'vs-dark' : 'vs'}
                  options={{
                    readOnly: true,
                    minimap: { enabled: !isMobile },
                    fontSize: 13.5,
                    fontFamily: FONT_MONO,
                    lineHeight: 22,
                    padding: { top: 14, bottom: 14 },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    renderLineHighlight: 'line',
                  }}
                />
              </Box>
            </>
          ) : (
            <Box sx={{ flexGrow: 1, display: 'grid', placeItems: 'center', color: t.textSecondary }}>
              <Typography sx={{ fontSize: '0.875rem' }}>Select a file to inspect its code.</Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Snackbar open={Boolean(toast)} autoHideDuration={2200} onClose={() => setToast('')} message={toast} />
    </Box>
  );
}
