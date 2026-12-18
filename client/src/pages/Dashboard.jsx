import { useEffect, useState, useMemo } from 'react';
import {
  Typography,
  Box,
  Skeleton,
  IconButton,
  Menu,
  MenuItem,
  Alert,
  TextField,
  InputAdornment,
  Button,
  Tooltip,
  Stack,
  useTheme,
} from '@mui/material';
import {
  MoreHorizontal,
  Plus,
  FolderCode,
  Download,
  Pencil,
  Trash2,
  Search,
  Code2,
  Database,
  Layers,
  LayoutGrid,
  X,
} from 'lucide-react';
import { getProjects, deleteProject, downloadProject } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import SEO from '../components/SEO';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../theme/tokens';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const isDark = theme.palette.mode === 'dark';

  const fetchProjects = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await getProjects({ limit: 100 });
      setProjects(res.data.projects || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch projects. Verify your connection and try again.');
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getProjects({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setProjects(res.data.projects || []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError('Failed to fetch projects. Verify your connection and try again.');
        setLoading(false);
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

  const availableFrameworks = useMemo(() => {
    const set = new Set(projects.map((p) => p.framework || 'express'));
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesFramework =
        frameworkFilter === 'all' || (p.framework || 'express') === frameworkFilter;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesFramework;
      return (
        matchesFramework &&
        (p.projectName?.toLowerCase().includes(q) ||
          p.projectSlug?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q))
      );
    });
  }, [projects, frameworkFilter, searchQuery]);

  const handleMenuOpen = (event, project) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const swalTheme = {
    background: t.bgSurface,
    color: t.textPrimary,
    customClass: { popup: 'rkgn-swal' },
  };

  const handleDelete = async (projectId) => {
    const targetId = projectId || selectedProject?._id;
    handleMenuClose();
    if (!targetId) return;

    const result = await Swal.fire({
      ...swalTheme,
      title: 'Delete project?',
      text: 'This removes the project configuration and generated blueprint permanently.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: t.danger,
      cancelButtonColor: isDark ? '#2B313B' : '#6B7280',
      confirmButtonText: 'Delete project',
      cancelButtonText: 'Cancel',
    });

    if (result.isConfirmed) {
      try {
        await deleteProject(targetId);
        fetchProjects();
        Swal.fire({
          ...swalTheme,
          title: 'Project deleted',
          text: 'The project has been removed from your workspace.',
          icon: 'success',
          timer: 1800,
          showConfirmButton: false,
        });
      } catch (err) {
        console.error(err);
        Swal.fire({
          ...swalTheme,
          icon: 'error',
          title: 'Delete failed',
          text: 'Could not delete the project. Please try again.',
        });
      }
    }
  };

  const handleDownload = async (project = selectedProject) => {
    const target = project || selectedProject;
    handleMenuClose();
    if (!target) return;

    try {
      const response = await downloadProject(target._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${target.projectSlug || 'project'}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'Download failed',
        text: 'Could not generate the project ZIP archive.',
      });
    }
  };

  return (
    <Box>
      <SEO title="Projects" description="Manage your generated backend projects." />

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontSize: { xs: '1.5rem', md: '1.75rem' },
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: t.textPrimary,
              mb: 0.5,
            }}
          >
            Projects
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
            Configure backend architectures, inspect source files in Monaco, and export ZIP archives.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button
            component={Link}
            to="/templates"
            variant="outlined"
            startIcon={<LayoutGrid size={15} strokeWidth={1.6} />}
            sx={{ flex: { xs: 1, sm: 'none' } }}
          >
            Templates
          </Button>
          <Button
            component={Link}
            to="/create"
            variant="contained"
            startIcon={<Plus size={16} strokeWidth={1.75} />}
            sx={{ flex: { xs: 1, sm: 'none' } }}
          >
            New project
          </Button>
        </Stack>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 2,
          mb: 3.5,
        }}
      >
        {[
          { label: 'Total projects', value: stats.totalProjects, meta: 'Saved in workspace' },
          { label: 'Data models', value: stats.totalModels, meta: 'Across all schemas' },
          { label: 'Active frameworks', value: stats.uniqueStacks, meta: 'Of 6 supported runtimes' },
        ].map((metric) => (
          <Box
            key={metric.label}
            sx={{
              p: 2.5,
              borderRadius: '12px',
              backgroundColor: t.bgSurface,
              border: `1px solid ${t.borderSubtle}`,
            }}
          >
            <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary, mb: 1 }}>
              {metric.label}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
              <Typography
                className="tabular-nums"
                sx={{
                  fontSize: '1.75rem',
                  fontWeight: 500,
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                  color: t.textPrimary,
                }}
              >
                {loading ? '—' : metric.value}
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                {metric.meta}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {!loading && projects.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
            mb: 3,
          }}
        >
          <TextField
            size="small"
            placeholder="Search projects"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', md: 300 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={15} strokeWidth={1.6} color={t.textMuted} />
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
                    <X size={14} strokeWidth={1.6} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          {availableFrameworks.length > 1 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
              <FilterChip
                label="All"
                active={frameworkFilter === 'all'}
                onClick={() => setFrameworkFilter('all')}
                tokens={t}
              />
              {availableFrameworks.map((fw) => (
                <FilterChip
                  key={fw}
                  label={getStackMeta(fw).frameworkLabel}
                  active={frameworkFilter === fw}
                  onClick={() => setFrameworkFilter(fw)}
                  tokens={t}
                />
              ))}
            </Box>
          )}
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchProjects}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {Array.from(new Array(6)).map((_, index) => (
            <Box
              key={index}
              sx={{
                p: 2.5,
                borderRadius: '12px',
                border: `1px solid ${t.borderSubtle}`,
                backgroundColor: t.bgSurface,
              }}
            >
              <Skeleton variant="text" width="55%" height={26} />
              <Skeleton variant="text" width="35%" height={18} sx={{ mb: 2 }} />
              <Skeleton variant="rectangular" height={44} sx={{ borderRadius: '8px', mb: 2 }} />
              <Skeleton variant="rectangular" height={34} sx={{ borderRadius: '8px' }} />
            </Box>
          ))}
        </Box>
      ) : projects.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 9,
            px: 3,
            backgroundColor: t.bgSurface,
            borderRadius: '12px',
            border: `1px dashed ${t.borderDefault}`,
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
            <FolderCode size={20} strokeWidth={1.6} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.75 }}>
            No backend projects yet
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, maxWidth: 380, mx: 'auto', mb: 3 }}>
            Configure your first stack, database, and data models to generate a downloadable repository.
          </Typography>
          <Stack direction="row" spacing={1.25} justifyContent="center">
            <Button
              component={Link}
              to="/templates"
              variant="outlined"
              startIcon={<LayoutGrid size={15} strokeWidth={1.6} />}
            >
              Browse templates
            </Button>
            <Button
              component={Link}
              to="/create"
              variant="contained"
              startIcon={<Plus size={16} strokeWidth={1.75} />}
            >
              Create project
            </Button>
          </Stack>
        </Box>
      ) : filteredProjects.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 7,
            px: 3,
            backgroundColor: t.bgSurface,
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
          }}
        >
          <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
            No matching projects
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, mb: 2 }}>
            Adjust your search query or clear the framework filter.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setSearchQuery('');
              setFrameworkFilter('all');
            }}
          >
            Reset filters
          </Button>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {filteredProjects.map((project) => {
            const stackMeta = getStackMeta(project.framework || project.language);
            const dbMeta = getDatabaseMeta(project.database?.type);
            const modelCount = project.models?.length || 0;

            return (
              <Box
                key={project._id}
                onClick={(e) => {
                  if (e.target.closest('button') || e.target.closest('a')) return;
                  navigate(`/project/${project._id}`);
                }}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '12px',
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgSurface,
                  cursor: 'pointer',
                  overflow: 'hidden',
                  transition: `border-color 150ms ${EASE_STANDARD}, transform 150ms ${EASE_STANDARD}`,
                  '&:hover': {
                    borderColor: t.borderStrong,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box sx={{ p: 2.5, flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        component={Link}
                        to={`/project/${project._id}`}
                        sx={{
                          display: 'block',
                          fontSize: '1rem',
                          fontWeight: 500,
                          color: t.textPrimary,
                          textDecoration: 'none',
                          lineHeight: 1.3,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {project.projectName}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.72rem',
                          color: t.textMuted,
                          mt: 0.35,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        /{project.projectSlug || 'project'}
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      aria-label="Project options"
                      onClick={(e) => handleMenuOpen(e, project)}
                      sx={{ mt: -0.5, mr: -0.5 }}
                    >
                      <MoreHorizontal size={17} strokeWidth={1.6} />
                    </IconButton>
                  </Box>

                  {project.description && (
                    <Typography
                      sx={{
                        fontSize: '0.84rem',
                        color: t.textSecondary,
                        lineHeight: 1.5,
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {project.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: project.description ? 0 : 2 }}>
                    <SpecTag icon={Layers} label={stackMeta.frameworkLabel} tokens={t} accent />
                    <SpecTag icon={Database} label={dbMeta.label} tokens={t} />
                    <SpecTag
                      label={`${modelCount} ${modelCount === 1 ? 'model' : 'models'}`}
                      tokens={t}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    px: 2,
                    py: 1.25,
                    borderTop: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgCanvas,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Button
                    component={Link}
                    to={`/project/${project._id}`}
                    size="small"
                    variant="text"
                    startIcon={<Code2 size={14} strokeWidth={1.6} />}
                    sx={{
                      color: t.textPrimary,
                      fontSize: '0.8125rem',
                      px: 1.25,
                      '&:hover': { backgroundColor: t.bgRaised },
                    }}
                  >
                    Open IDE
                  </Button>

                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Edit configuration">
                      <IconButton
                        component={Link}
                        to={`/project/${project._id}/edit`}
                        size="small"
                        aria-label="Edit project"
                      >
                        <Pencil size={15} strokeWidth={1.6} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download ZIP">
                      <IconButton
                        size="small"
                        aria-label="Download ZIP"
                        onClick={() => handleDownload(project)}
                      >
                        <Download size={15} strokeWidth={1.6} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem
          onClick={() => {
            const id = selectedProject?._id;
            handleMenuClose();
            if (id) navigate(`/project/${id}`);
          }}
          sx={{ gap: 1.25 }}
        >
          <Code2 size={15} strokeWidth={1.6} />
          <span>Open in IDE</span>
        </MenuItem>
        <MenuItem
          onClick={() => {
            const id = selectedProject?._id;
            handleMenuClose();
            if (id) navigate(`/project/${id}/edit`);
          }}
          sx={{ gap: 1.25 }}
        >
          <Pencil size={15} strokeWidth={1.6} />
          <span>Edit configuration</span>
        </MenuItem>
        <MenuItem onClick={() => handleDownload(selectedProject)} sx={{ gap: 1.25 }}>
          <Download size={15} strokeWidth={1.6} />
          <span>Download ZIP</span>
        </MenuItem>
        <MenuItem
          onClick={() => handleDelete(selectedProject?._id)}
          sx={{ gap: 1.25, color: t.danger }}
        >
          <Trash2 size={15} strokeWidth={1.6} />
          <span>Delete project</span>
        </MenuItem>
      </Menu>
    </Box>
  );
}

function SpecTag({ icon: Icon, label, tokens, accent = false }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.6,
        px: 1,
        py: 0.35,
        borderRadius: '4px',
        backgroundColor: accent ? tokens.accentSubtle : tokens.bgRaised,
        border: '1px solid',
        borderColor: accent ? tokens.accentBorder : tokens.borderSubtle,
        color: accent ? tokens.accentText : tokens.textSecondary,
        fontFamily: FONT_MONO,
        fontSize: '0.72rem',
        lineHeight: 1.3,
      }}
    >
      {Icon && <Icon size={12} strokeWidth={1.6} />}
      <span>{label}</span>
    </Box>
  );
}

function FilterChip({ label, active, onClick, tokens }) {
  return (
    <Box
      component="button"
      type="button"
      aria-pressed={active}
      onClick={onClick}
      sx={{
        appearance: 'none',
        border: '1px solid',
        borderColor: active ? tokens.accentBorder : tokens.borderSubtle,
        backgroundColor: active ? tokens.accentSubtle : tokens.bgSurface,
        color: active ? tokens.accentText : tokens.textSecondary,
        borderRadius: '6px',
        px: 1.5,
        py: 0.6,
        fontFamily: 'inherit',
        fontSize: '0.8125rem',
        fontWeight: 500,
        cursor: 'pointer',
        transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}, border-color 140ms ${EASE_STANDARD}`,
        '&:hover': {
          borderColor: active ? tokens.accent : tokens.borderDefault,
          color: active ? tokens.accentText : tokens.textPrimary,
        },
      }}
    >
      {label}
    </Box>
  );
}
