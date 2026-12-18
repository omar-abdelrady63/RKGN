import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,
  Button,
  Stack,
  Skeleton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  useTheme,
} from '@mui/material';
import {
  Search,
  Layers,
  Database,
  ArrowRight,
  Check,
  Eye,
  Plus,
  X,
} from 'lucide-react';
import AuthContext from '../context/AuthContext';
import SEO from '../components/SEO';
import { getTemplates } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../theme/tokens';

export default function Templates() {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [templates, setTemplates] = useState([]);
  const [filters, setFilters] = useState({ frameworks: [], databases: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [databaseFilter, setDatabaseFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [inspectTemplate, setInspectTemplate] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const params = {};
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (frameworkFilter !== 'all') params.framework = frameworkFilter;
      if (databaseFilter !== 'all') params.database = databaseFilter;

      getTemplates(params)
        .then((res) => {
          if (!active) return;
          setTemplates(res.data?.templates || []);
          if (res.data?.filters) {
            setFilters(res.data.filters);
          }
          setError('');
        })
        .catch(() => {
          if (!active) return;
          setError('Could not load the template catalog. Please try again.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, frameworkFilter, databaseFilter, retryKey]);

  const handleUseTemplate = (template) => {
    if (!isAuthenticated) {
      navigate('/signup');
      return;
    }
    navigate(`/create?template=${encodeURIComponent(template.id)}`, {
      state: { template },
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setFrameworkFilter('all');
    setDatabaseFilter('all');
  };

  const content = (
    <Box>
      <SEO
        title="Templates"
        description="Browse curated backend starter blueprints across Express, NestJS, Django, Spring Boot, and Laravel."
      />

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
            Template catalog
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, maxWidth: '62ch' }}>
            Start from a production-shaped backend blueprint with models, CRUD endpoints, and database wiring pre-configured.
          </Typography>
        </Box>

        <Button
          component={Link}
          to={isAuthenticated ? '/create' : '/signup'}
          variant="contained"
          startIcon={<Plus size={16} strokeWidth={1.75} />}
          sx={{ flexShrink: 0 }}
        >
          {isAuthenticated ? 'Blank project' : 'Start from scratch'}
        </Button>
      </Box>

      <Box
        sx={{
          p: 2,
          mb: 3,
          borderRadius: '12px',
          backgroundColor: t.bgSurface,
          border: `1px solid ${t.borderSubtle}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.75,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <TextField
            size="small"
            placeholder="Search templates by domain, stack, model, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', md: 360 } }}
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

          <Typography
            className="tabular-nums"
            sx={{ fontFamily: FONT_MONO, fontSize: '0.75rem', color: t.textMuted }}
          >
            {loading ? 'Loading...' : `${templates.length} ${templates.length === 1 ? 'template' : 'templates'}`}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontSize: '0.75rem', color: t.textMuted, mr: 0.5 }}>
            Framework:
          </Typography>
          <FilterPill
            label="All"
            active={frameworkFilter === 'all'}
            onClick={() => setFrameworkFilter('all')}
            tokens={t}
          />
          {filters.frameworks.map((fw) => (
            <FilterPill
              key={fw}
              label={getStackMeta(fw).frameworkLabel}
              active={frameworkFilter === fw}
              onClick={() => setFrameworkFilter(fw)}
              tokens={t}
            />
          ))}

          <Box sx={{ width: { xs: '100%', sm: 12 }, height: 0 }} />

          <Typography sx={{ fontSize: '0.75rem', color: t.textMuted, mr: 0.5 }}>
            Database:
          </Typography>
          <FilterPill
            label="All"
            active={databaseFilter === 'all'}
            onClick={() => setDatabaseFilter('all')}
            tokens={t}
          />
          {filters.databases.map((db) => (
            <FilterPill
              key={db}
              label={getDatabaseMeta(db).label}
              active={databaseFilter === db}
              onClick={() => setDatabaseFilter(db)}
              tokens={t}
            />
          ))}
        </Box>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setError('');
                setLoading(true);
                setRetryKey((k) => k + 1);
              }}
            >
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
          {Array.from(new Array(6)).map((_, i) => (
            <Box
              key={i}
              sx={{
                p: 2.5,
                borderRadius: '12px',
                border: `1px solid ${t.borderSubtle}`,
                backgroundColor: t.bgSurface,
              }}
            >
              <Skeleton variant="text" width="60%" height={28} />
              <Skeleton variant="text" width="90%" height={20} sx={{ mb: 2 }} />
              <Skeleton variant="rectangular" height={68} sx={{ borderRadius: '8px', mb: 2 }} />
              <Skeleton variant="rectangular" height={34} sx={{ borderRadius: '8px' }} />
            </Box>
          ))}
        </Box>
      ) : templates.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            px: 3,
            backgroundColor: t.bgSurface,
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
          }}
        >
          <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
            No matching templates
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, mb: 2 }}>
            Try broadening your search or clearing the stack filters.
          </Typography>
          <Button variant="outlined" size="small" onClick={resetFilters}>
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
          {templates.map((template) => {
            const stackMeta = getStackMeta(template.framework || template.language);
            const dbMeta = getDatabaseMeta(template.database?.type);

            return (
              <Box
                key={template.id}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '12px',
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgSurface,
                  overflow: 'hidden',
                  transition: `border-color 150ms ${EASE_STANDARD}, transform 150ms ${EASE_STANDARD}`,
                  '&:hover': {
                    borderColor: t.borderStrong,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box sx={{ p: 2.5, flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.75 }}>
                    <Badge icon={Layers} label={stackMeta.frameworkLabel} tokens={t} accent />
                    <Badge icon={Database} label={dbMeta.label} tokens={t} />
                    <Badge
                      label={`${template.modelCount} ${template.modelCount === 1 ? 'model' : 'models'}`}
                      tokens={t}
                    />
                  </Box>

                  <Typography
                    sx={{
                      fontSize: '1.02rem',
                      fontWeight: 500,
                      color: t.textPrimary,
                      lineHeight: 1.3,
                      mb: 0.5,
                    }}
                  >
                    {template.name}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, lineHeight: 1.5, mb: 2 }}>
                    {template.tagline}
                  </Typography>

                  {template.highlights?.length > 0 && (
                    <Stack spacing={0.65} sx={{ mb: 2 }}>
                      {template.highlights.map((item) => (
                        <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                          <Check size={13} strokeWidth={2.2} color={t.positive} style={{ flexShrink: 0 }} />
                          <Typography sx={{ fontSize: '0.79rem', color: t.textSecondary }}>
                            {item}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
                    {(template.models || []).map((m) => (
                      <Typography
                        key={m.name}
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.7rem',
                          color: t.textMuted,
                          px: 0.85,
                          py: 0.25,
                          borderRadius: '4px',
                          backgroundColor: t.bgCanvas,
                          border: `1px solid ${t.borderSubtle}`,
                        }}
                      >
                        {m.name} ({m.fields?.length || 0})
                      </Typography>
                    ))}
                  </Box>
                </Box>

                <Box
                  sx={{
                    px: 2,
                    py: 1.35,
                    borderTop: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgCanvas,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<Eye size={14} strokeWidth={1.6} />}
                    onClick={() => setInspectTemplate(template)}
                    sx={{ color: t.textSecondary, fontSize: '0.8rem' }}
                  >
                    Inspect schema
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    endIcon={<ArrowRight size={14} strokeWidth={1.75} />}
                    onClick={() => handleUseTemplate(template)}
                  >
                    Use template
                  </Button>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      <Dialog
        open={Boolean(inspectTemplate)}
        onClose={() => setInspectTemplate(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderDefault}`,
            borderRadius: '12px',
          },
        }}
      >
        {inspectTemplate && (
          <>
            <DialogTitle
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `1px solid ${t.borderSubtle}`,
                py: 2,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: '1.05rem', fontWeight: 500, color: t.textPrimary }}>
                  {inspectTemplate.name}
                </Typography>
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.73rem', color: t.textMuted, mt: 0.25 }}>
                  {getStackMeta(inspectTemplate.framework).frameworkLabel} ·{' '}
                  {getDatabaseMeta(inspectTemplate.database?.type).label}
                </Typography>
              </Box>
              <IconButton size="small" aria-label="Close schema preview" onClick={() => setInspectTemplate(null)}>
                <X size={16} strokeWidth={1.7} />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ py: 2.5 }}>
              <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, lineHeight: 1.6, mb: 2.5 }}>
                {inspectTemplate.description}
              </Typography>

              <Typography sx={{ fontSize: '0.78rem', fontWeight: 500, color: t.textMuted, mb: 1.25 }}>
                Included data models
              </Typography>
              <Stack spacing={1.5}>
                {(inspectTemplate.models || []).map((model) => (
                  <Box
                    key={model.name}
                    sx={{
                      borderRadius: '8px',
                      border: `1px solid ${t.borderSubtle}`,
                      backgroundColor: t.bgCanvas,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        px: 1.75,
                        py: 1,
                        borderBottom: `1px solid ${t.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.82rem', fontWeight: 500, color: t.textPrimary }}>
                        {model.name}
                      </Typography>
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: model.crud ? t.positive : t.textMuted }}>
                        {model.crud ? 'CRUD enabled' : 'Model only'}
                      </Typography>
                    </Box>
                    <Stack divider={<Box sx={{ borderBottom: `1px solid ${t.borderSubtle}` }} />}>
                      {(model.fields || []).map((field) => (
                        <Box
                          key={field.name}
                          sx={{
                            px: 1.75,
                            py: 0.75,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1,
                          }}
                        >
                          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                            {field.name}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.accentText }}>
                              {field.type}
                            </Typography>
                            {field.required && (
                              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted }}>
                                required
                              </Typography>
                            )}
                            {field.unique && (
                              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.warning }}>
                                unique
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </DialogContent>

            <DialogActions
              sx={{
                px: 3,
                py: 2,
                borderTop: `1px solid ${t.borderSubtle}`,
                backgroundColor: t.bgCanvas,
              }}
            >
              <Button variant="outlined" size="small" onClick={() => setInspectTemplate(null)}>
                Close
              </Button>
              <Button
                variant="contained"
                size="small"
                endIcon={<ArrowRight size={14} strokeWidth={1.75} />}
                onClick={() => {
                  const target = inspectTemplate;
                  setInspectTemplate(null);
                  handleUseTemplate(target);
                }}
              >
                Use this template
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );

  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        {content}
      </Container>
    );
  }

  return content;
}

function Badge({ icon: Icon, label, tokens, accent = false }) {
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

function FilterPill({ label, active, onClick, tokens }) {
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
        backgroundColor: active ? tokens.accentSubtle : tokens.bgCanvas,
        color: active ? tokens.accentText : tokens.textSecondary,
        borderRadius: '6px',
        px: 1.3,
        py: 0.45,
        fontFamily: 'inherit',
        fontSize: '0.79rem',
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
