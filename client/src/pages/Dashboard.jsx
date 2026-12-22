import { useEffect, useState, useMemo } from 'react';
import {
  Typography,
  Box,
  Skeleton,
  IconButton,
  Alert,
  TextField,
  InputAdornment,
  Button,
  Tooltip,
  Stack,
  Snackbar,
  useTheme,
} from '@mui/material';
import {
  Plus,
  Download,
  Pencil,
  Trash2,
  Search,
  LayoutGrid,
  Code2,
  X,
} from 'lucide-react';
import { getProjects, deleteProject, downloadProject } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../theme/tokens';

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ open: false, text: '', severity: 'info' });

  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

  const fetchProjects = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await getProjects({ limit: 100 });
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch projects. Verify your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getProjects({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setProjects(res.data.projects || []);
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError('Failed to fetch projects. Verify your connection and try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalModels = projects.reduce((sum, p) => sum + (p.models?.length || 0), 0);
    const uniqueStacks = new Set(projects.map((p) => p.framework || 'express'));
    return {
      totalProjects: projects.length,
      totalModels,
      uniqueStacks: uniqueStacks.size,
    };
  }, [projects]);

  const frameworkCounts = useMemo(() => {
    const counts = new Map();
    for (const p of projects) {
      const fw = p.framework || 'express';
      counts.set(fw, (counts.get(fw) || 0) + 1);
    }
    return Array.from(counts.entries());
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesFramework =
        frameworkFilter === 'all' || (p.framework || 'express') === frameworkFilter;
      if (!q) return matchesFramework;
      return (
        matchesFramework &&
        (p.projectName?.toLowerCase().includes(q) ||
          p.projectSlug?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q))
      );
    });
  }, [projects, frameworkFilter, searchQuery]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget._id);
      setDeleteTarget(null);
      await fetchProjects();
      setToast({ open: true, text: 'Project deleted.', severity: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ open: true, text: 'Could not delete the project. Try again.', severity: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async (event, project) => {
    event.stopPropagation();
    try {
      const response = await downloadProject(project._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${project.projectSlug || 'project'}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setToast({ open: true, text: `Downloaded ${project.projectSlug || 'project'}.zip`, severity: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ open: true, text: 'Could not generate ZIP archive.', severity: 'error' });
    }
  };

  return (
    <Box>
      <SEO title="Projects" description="Manage your generated backend projects." />

      {/* Header Row with Inline Calibrated Telemetry */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          pb: 2.5,
          mb: 2.5,
          borderBottom: `1px solid ${t.borderDefault}`,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontSize: { xs: '1.5rem', md: '1.75rem' },
              fontWeight: 600,
              letterSpacing: '-0.025em',
              color: t.textPrimary,
              mb: 0.75,
            }}
          >
            Projects
          </Typography>
          <Stack
            direction="row"
            spacing={2}
            divider={
              <Box aria-hidden="true" sx={{ width: '1px', height: 12, bgcolor: t.borderDefault, alignSelf: 'center' }} />
            }
            sx={{ fontFamily: FONT_MONO, fontSize: '0.74rem', color: t.textSecondary }}
          >
            <span className="tabular-nums">{stats.totalProjects} repos</span>
            <span className="tabular-nums">{stats.totalModels} models</span>
            <span className="tabular-nums">{stats.uniqueStacks} stacks</span>
          </Stack>
        </Box>

        <Stack direction="row" spacing={1.25}>
          <Button
            component={Link}
            to="/templates"
            variant="outlined"
            size="small"
            startIcon={<LayoutGrid size={14} strokeWidth={1.7} />}
          >
            Templates
          </Button>
          <Button
            component={Link}
            to="/create"
            variant="contained"
            size="small"
            startIcon={<Plus size={15} strokeWidth={2} />}
          >
            New project
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2.5 }}
          action={
            <Button size="small" color="inherit" onClick={fetchProjects}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Filter Strip */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <TextField
          size="small"
          placeholder="Filter by name, slug, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: { xs: '100%', md: 320 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={14} strokeWidth={1.7} color={t.textMuted} />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  edge="end"
                >
                  <X size={13} strokeWidth={1.8} />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />

        {frameworkCounts.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            <Box
              component="button"
              type="button"
              aria-pressed={frameworkFilter === 'all'}
              onClick={() => setFrameworkFilter('all')}
              sx={{
                appearance: 'none',
                px: 1.25,
                py: 0.55,
                borderRadius: '2px',
                border: `1px solid ${frameworkFilter === 'all' ? t.accent : t.borderDefault}`,
                backgroundColor: frameworkFilter === 'all' ? t.accentSubtle : 'transparent',
                color: frameworkFilter === 'all' ? t.accentText : t.textSecondary,
                fontFamily: FONT_MONO,
                fontSize: '0.7rem',
                fontWeight: frameworkFilter === 'all' ? 600 : 400,
                cursor: 'pointer',
                transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                '&:hover': { borderColor: frameworkFilter === 'all' ? t.accent : t.borderStrong, color: t.textPrimary },
              }}
            >
              All ({projects.length})
            </Box>
            {frameworkCounts.map(([fw, count]) => {
              const active = frameworkFilter === fw;
              const color = getStackColor(fw, mode);
              return (
                <Box
                  key={fw}
                  component="button"
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFrameworkFilter(fw)}
                  sx={{
                    appearance: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.25,
                    py: 0.55,
                    borderRadius: '2px',
                    border: `1px solid ${active ? color : t.borderDefault}`,
                    backgroundColor: active ? t.bgRaised : 'transparent',
                    color: active ? t.textPrimary : t.textSecondary,
                    fontFamily: FONT_MONO,
                    fontSize: '0.7rem',
                    fontWeight: active ? 600 : 400,
                    cursor: 'pointer',
                    transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                    '&:hover': { borderColor: color, color: t.textPrimary },
                  }}
                >
                  <Box sx={{ width: '2px', height: 10, backgroundColor: color }} />
                  <span>{getStackMeta(fw).frameworkLabel}</span>
                  <Box component="span" sx={{ color: t.textMuted }} className="tabular-nums">
                    {count}
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Repository Table */}
      <Box
        sx={{
          border: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgSurface,
        }}
      >
        <Box
          sx={{
            display: { xs: 'none', md: 'grid' },
            gridTemplateColumns: 'minmax(0, 2.2fr) minmax(0, 1.3fr) minmax(0, 0.9fr) 82px 128px 180px',
            alignItems: 'center',
            gap: 2,
            px: 2.5,
            py: 1.15,
            borderBottom: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgCanvas,
            fontFamily: FONT_MONO,
            fontSize: '0.68rem',
            letterSpacing: '0.07em',
            color: t.textMuted,
          }}
        >
          <span>REPOSITORY</span>
          <span>STACK</span>
          <span>DATABASE</span>
          <span>MODELS</span>
          <span>UPDATED</span>
          <span style={{ textAlign: 'right' }}>ACTIONS</span>
        </Box>

        {loading ? (
          <Stack>
            {[0, 1, 2, 3].map((row) => (
              <Box
                key={row}
                sx={{
                  px: 2.5,
                  py: 2,
                  borderBottom: row < 3 ? `1px solid ${t.borderSubtle}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Skeleton variant="rectangular" width="32%" height={20} />
                <Skeleton variant="rectangular" width="18%" height={18} />
                <Skeleton variant="rectangular" width="14%" height={18} />
                <Skeleton variant="rectangular" width="10%" height={18} sx={{ ml: 'auto' }} />
              </Box>
            ))}
          </Stack>
        ) : projects.length === 0 ? (
          <Box sx={{ px: 3, py: 7, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: t.textPrimary, mb: 0.75 }}>
              No backend repositories yet
            </Typography>
            <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, maxWidth: '46ch', mx: 'auto', mb: 3 }}>
              Configure your first stack, database, and data models — or start from a curated blueprint template.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent="center">
              <Button component={Link} to="/create" variant="contained" startIcon={<Plus size={15} />}>
                Create first project
              </Button>
              <Button component={Link} to="/templates" variant="outlined">
                Start from template
              </Button>
            </Stack>
          </Box>
        ) : filteredProjects.length === 0 ? (
          <Box sx={{ px: 3, py: 6, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: t.textPrimary, mb: 0.75 }}>
              No matching repositories
            </Typography>
            <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, mb: 2 }}>
              Try clearing your search query or switching the framework filter.
            </Typography>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setFrameworkFilter('all');
              }}
            >
              Reset filters
            </Button>
          </Box>
        ) : (
          filteredProjects.map((project, idx) => {
            const stack = getStackMeta(project.framework || project.language);
            const db = getDatabaseMeta(project.database?.type);
            const lineColor = getStackColor(stack.framework, mode);
            const modelCount = project.models?.length || 0;

            return (
              <Box
                key={project._id}
                onClick={() => navigate(`/project/${project._id}`)}
                sx={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'minmax(0, 2.2fr) minmax(0, 1.3fr) minmax(0, 0.9fr) 82px 128px 180px',
                  },
                  alignItems: 'center',
                  gap: { xs: 1.25, md: 2 },
                  px: 2.5,
                  py: 1.75,
                  borderBottom: idx < filteredProjects.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                  cursor: 'pointer',
                  transition: `background-color 140ms ${EASE_STANDARD}`,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '2px',
                    backgroundColor: lineColor,
                    opacity: 0.72,
                  },
                  '&:hover': {
                    backgroundColor: t.bgRaised,
                    '&::before': { opacity: 1 },
                  },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: '0.92rem',
                      fontWeight: 600,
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
                      fontFamily: FONT_MONO,
                      fontSize: '0.72rem',
                      color: t.textMuted,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {project.projectSlug || 'untitled'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.84rem', color: t.textPrimary }}>
                    {stack.frameworkLabel}
                  </Typography>
                  <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}>
                    {stack.ext}
                  </Typography>
                </Box>

                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textSecondary }}>
                  {db.label}
                </Typography>

                <Typography
                  className="tabular-nums"
                  sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textSecondary }}
                >
                  {modelCount} {modelCount === 1 ? 'model' : 'models'}
                </Typography>

                <Typography
                  className="tabular-nums"
                  sx={{
                    display: { xs: 'none', md: 'block' },
                    fontFamily: FONT_MONO,
                    fontSize: '0.74rem',
                    color: t.textMuted,
                  }}
                >
                  {formatDate(project.updatedAt || project.createdAt)}
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: { xs: 'flex-start', md: 'flex-end' },
                    gap: 0.5,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    component={Link}
                    to={`/project/${project._id}`}
                    size="small"
                    variant="outlined"
                    startIcon={<Code2 size={13} strokeWidth={1.7} />}
                    sx={{ mr: 0.5 }}
                  >
                    Open
                  </Button>
                  <Tooltip title="Download ZIP">
                    <IconButton
                      aria-label={`Download ${project.projectName}`}
                      size="small"
                      onClick={(e) => handleDownload(e, project)}
                    >
                      <Download size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit blueprint">
                    <IconButton
                      aria-label={`Edit ${project.projectName}`}
                      component={Link}
                      to={`/project/${project._id}/edit`}
                      size="small"
                    >
                      <Pencil size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete project">
                    <IconButton
                      aria-label={`Delete ${project.projectName}`}
                      size="small"
                      onClick={() => setDeleteTarget(project)}
                      sx={{ '&:hover': { color: t.danger, backgroundColor: t.dangerSubtle } }}
                    >
                      <Trash2 size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            );
          })
        )}
      </Box>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={`This permanently removes "${deleteTarget?.projectName || ''}" and its blueprint snapshots.`}
        confirmLabel="Delete project"
        tone="danger"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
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
