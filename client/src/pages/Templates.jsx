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
import { Search, ArrowRight, Eye, Plus, X } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import SEO from '../components/SEO';
import { getTemplates } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../theme/tokens';

function FilterTick({ label, active, color, onClick, tokens }) {
  return (
    <Box
      component="button"
      type="button"
      aria-pressed={active}
      onClick={onClick}
      sx={{
        appearance: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.7,
        px: 1.2,
        py: 0.5,
        borderRadius: '2px',
        border: `1px solid ${active ? color || tokens.accent : tokens.borderDefault}`,
        backgroundColor: active ? tokens.bgRaised : 'transparent',
        color: active ? tokens.textPrimary : tokens.textSecondary,
        fontFamily: FONT_MONO,
        fontSize: '0.7rem',
        fontWeight: active ? 600 : 400,
        cursor: 'pointer',
        transition: `border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
        '&:hover': {
          borderColor: color || tokens.borderStrong,
          color: tokens.textPrimary,
        },
      }}
    >
      {color && <Box sx={{ width: '2px', height: 10, backgroundColor: color }} />}
      <span>{label}</span>
    </Box>
  );
}

export default function Templates() {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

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

  const body = (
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
              mb: 0.5,
            }}
          >
            Template catalog
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, maxWidth: '62ch' }}>
            Start from a production-shaped backend blueprint with models, CRUD routes, and database wiring pre-configured.
          </Typography>
        </Box>

        <Button
          component={Link}
          to={isAuthenticated ? '/create' : '/signup'}
          variant="contained"
          size="small"
          startIcon={<Plus size={15} strokeWidth={2} />}
          sx={{ flexShrink: 0 }}
        >
          {isAuthenticated ? 'Blank project' : 'Start from scratch'}
        </Button>
      </Box>

      {/* Filter Strip */}
      <Box
        sx={{
          p: 2,
          mb: 3,
          border: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgSurface,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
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
            placeholder="Search templates, stack, or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', md: 390 } }}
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

          <Typography
            className="tabular-nums"
            sx={{ fontFamily: FONT_MONO, fontSize: '0.73rem', color: t.textMuted }}
          >
            {loading ? 'Loading...' : `${templates.length} ${templates.length === 1 ? 'blueprint' : 'blueprints'}`}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted, mr: 0.5 }}>
            STACK:
          </Typography>
          <FilterTick
            label="All"
            active={frameworkFilter === 'all'}
            onClick={() => setFrameworkFilter('all')}
            tokens={t}
          />
          {filters.frameworks.map((fw) => (
            <FilterTick
              key={fw}
              label={getStackMeta(fw).frameworkLabel}
              active={frameworkFilter === fw}
              color={getStackColor(fw, mode)}
              onClick={() => setFrameworkFilter(fw)}
              tokens={t}
            />
          ))}

          <Box sx={{ width: { xs: '100%', sm: 10 }, height: 0 }} />

          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted, mr: 0.5 }}>
            DB:
          </Typography>
          <FilterTick
            label="All"
            active={databaseFilter === 'all'}
            onClick={() => setDatabaseFilter('all')}
            tokens={t}
          />
          {filters.databases.map((db) => (
            <FilterTick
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
              size="small"
              color="inherit"
              onClick={() => {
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
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} sx={{ p: 3, border: `1px solid ${t.borderSubtle}`, backgroundColor: t.bgSurface }}>
              <Skeleton width="45%" height={22} sx={{ mb: 1 }} />
              <Skeleton width="90%" height={16} sx={{ mb: 0.5 }} />
              <Skeleton width="70%" height={16} />
            </Box>
          ))}
        </Box>
      ) : templates.length === 0 ? (
        <Box
          sx={{
            p: 6,
            textAlign: 'center',
            border: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgSurface,
          }}
        >
          <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: t.textPrimary, mb: 0.75 }}>
            No templates match these filters
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, mb: 2 }}>
            Reset your stack, database, or search query to inspect the full catalog.
          </Typography>
          <Button variant="outlined" size="small" onClick={resetFilters}>
            Reset filters
          </Button>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
            borderTop: `1px solid ${t.borderDefault}`,
            borderLeft: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgSurface,
          }}
        >
          {templates.map((tpl) => {
            const stack = getStackMeta(tpl.framework || tpl.language);
            const db = getDatabaseMeta(tpl.database?.type);
            const lineColor = getStackColor(stack.framework, mode);
            const modelCount = tpl.models?.length || 0;

            return (
              <Box
                key={tpl.id}
                sx={{
                  p: 3,
                  borderRight: `1px solid ${t.borderDefault}`,
                  borderBottom: `1px solid ${t.borderDefault}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 2.5,
                  transition: `background-color 140ms ${EASE_STANDARD}`,
                  '&:hover': { backgroundColor: t.bgRaised },
                }}
              >
                <Box>
                  <Box
                    aria-hidden="true"
                    sx={{ width: 28, height: '2px', backgroundColor: lineColor, mb: 1.75 }}
                  />
                  <Typography sx={{ fontSize: '1.05rem', fontWeight: 600, color: t.textPrimary, mb: 0.75 }}>
                    {tpl.name}
                  </Typography>
                  <Typography sx={{ fontSize: '0.86rem', color: t.textSecondary, lineHeight: 1.55, mb: 2 }}>
                    {tpl.description || tpl.tagline}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1.5}
                    divider={
                      <Box aria-hidden="true" sx={{ width: '1px', height: 11, bgcolor: t.borderDefault, alignSelf: 'center' }} />
                    }
                    sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted, flexWrap: 'wrap' }}
                  >
                    <Box component="span" sx={{ color: t.textPrimary }}>
                      {stack.frameworkLabel}
                    </Box>
                    <span>{db.label}</span>
                    <span className="tabular-nums">
                      {modelCount} {modelCount === 1 ? 'model' : 'models'}
                    </span>
                  </Stack>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Eye size={13} strokeWidth={1.7} />}
                    onClick={() => setInspectTemplate(tpl)}
                  >
                    Inspect schema
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    endIcon={<ArrowRight size={13} strokeWidth={2} />}
                    onClick={() => handleUseTemplate(tpl)}
                  >
                    Use template
                  </Button>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {/* Inspect Schema Dialog */}
      <Dialog
        open={Boolean(inspectTemplate)}
        onClose={() => setInspectTemplate(null)}
        maxWidth="md"
        fullWidth
      >
        {inspectTemplate && (
          <>
            <DialogTitle
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `1px solid ${t.borderDefault}`,
                pb: 1.75,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: '1.05rem', fontWeight: 600, color: t.textPrimary }}>
                  {inspectTemplate.name}
                </Typography>
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted, mt: 0.25 }}>
                  {getStackMeta(inspectTemplate.framework || inspectTemplate.language).frameworkLabel} ·{' '}
                  {getDatabaseMeta(inspectTemplate.database?.type).label}
                </Typography>
              </Box>
              <IconButton size="small" aria-label="Close dialog" onClick={() => setInspectTemplate(null)}>
                <X size={17} strokeWidth={1.7} />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ pt: 2.5 }}>
              <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, mb: 2.5 }}>
                {inspectTemplate.description || inspectTemplate.tagline}
              </Typography>

              <Stack spacing={2}>
                {(inspectTemplate.models || []).map((model) => (
                  <Box key={model.name} sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgCanvas }}>
                    <Box
                      sx={{
                        px: 2,
                        py: 1,
                        borderBottom: `1px solid ${t.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.82rem', fontWeight: 600, color: t.textPrimary }}>
                        {model.name}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.68rem',
                          color: model.crud ? t.positive : t.textMuted,
                        }}
                      >
                        {model.crud ? 'CRUD ROUTES' : 'SCHEMA ONLY'}
                      </Typography>
                    </Box>
                    <Box sx={{ px: 2, py: 1 }}>
                      {(model.fields || []).map((field, fIdx) => (
                        <Box
                          key={field.name || fIdx}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            py: 0.5,
                            borderBottom:
                              fIdx < (model.fields || []).length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                            fontFamily: FONT_MONO,
                            fontSize: '0.75rem',
                          }}
                        >
                          <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Box component="span" sx={{ color: t.textPrimary }}>
                              {field.name}
                            </Box>
                            <Box component="span" sx={{ color: t.info }}>
                              {field.type}
                            </Box>
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1, color: t.textMuted, fontSize: '0.68rem' }}>
                            {field.required && <span>required</span>}
                            {field.unique && <span>unique</span>}
                            {field.default !== undefined && field.default !== '' && (
                              <span>= {String(field.default)}</span>
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ))}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.75, borderTop: `1px solid ${t.borderDefault}` }}>
              <Button variant="outlined" size="small" onClick={() => setInspectTemplate(null)}>
                Close
              </Button>
              <Button
                variant="contained"
                size="small"
                endIcon={<ArrowRight size={14} strokeWidth={2} />}
                onClick={() => handleUseTemplate(inspectTemplate)}
              >
                Use template
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );

  return isAuthenticated ? (
    body
  ) : (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {body}
    </Container>
  );
}
