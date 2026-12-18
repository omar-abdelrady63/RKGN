import { useState, useContext, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  Drawer,
  IconButton,
  ThemeProvider,
  CssBaseline,
} from '@mui/material';
import { createTheme } from '@mui/material/styles';
import {
  ArrowRight,
  Menu as MenuIcon,
  X,
  Layers,
  Database,
  Code2,
  Download,
  Terminal,
  GitBranch,
  Cpu,
} from 'lucide-react';
import AuthContext from '../context/AuthContext';
import SEO from '../components/SEO';
import BrandMark from '../components/common/BrandMark';
import LandingWorkbench from '../components/landing/LandingWorkbench';
import { STACK_CATALOG, DATABASE_CATALOG } from '../data/stacks';
import { TOKENS, FONT_MONO, EASE_STANDARD } from '../theme/tokens';
import { getDesignTokens } from '../theme/theme';

const t = TOKENS.dark;

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Choose runtime and database',
    description:
      'Pick from six backend frameworks and pair with MongoDB, PostgreSQL, or MySQL. Drivers and environment files wire up automatically.',
    icon: Layers,
  },
  {
    step: '02',
    title: 'Define models and CRUD routes',
    description:
      'Add entities, field types, defaults, and unique or required rules. Toggle automatic CRUD route and controller generation per model.',
    icon: Database,
  },
  {
    step: '03',
    title: 'Edit and refine in Monaco',
    description:
      'Inspect every generated file in a full browser IDE with live syntax checks and targeted Gemini code edits on individual files.',
    icon: Code2,
  },
  {
    step: '04',
    title: 'Download a clean repository',
    description:
      'Export the full folder structure as a standard ZIP archive with package manifests, config files, and setup documentation.',
    icon: Download,
  },
];

const SCHEMA_FIELDS = [
  { name: 'email', type: 'String', required: true, unique: true },
  { name: 'role', type: 'String', required: true, unique: false },
  { name: 'isActive', type: 'Boolean', required: false, unique: false },
  { name: 'lastLogin', type: 'Date', required: false, unique: false },
];

const STACK_LOGO_SRC = {
  express: '/Logos/express.png',
  nest: '/Logos/nest.png',
  django: '/Logos/django.jpg',
  spring_boot: '/Logos/spring.png',
  laravel: '/Logos/laravel.png',
  aspnet: '/Logos/ASP.jpg',
  mongodb: '/Logos/mongo.jpg',
  postgresql: '/Logos/postgresql.png',
  mysql: '/Logos/mysql.png',
};

const CAROUSEL_ITEMS = [
  ...STACK_CATALOG.map((stack) => ({
    kind: 'framework',
    id: stack.framework,
    label: stack.frameworkLabel,
    sub: stack.languageLabel,
  })),
  ...DATABASE_CATALOG.map((db) => ({
    kind: 'database',
    id: db.id,
    label: db.label,
    sub: 'Database',
  })),
];

export default function LandingPage() {
  const { isAuthenticated } = useContext(AuthContext);
  const [activeFramework, setActiveFramework] = useState(STACK_CATALOG[0].framework);
  const [crudEnabled, setCrudEnabled] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const darkTheme = useMemo(() => createTheme(getDesignTokens('dark')), []);

  useEffect(() => {
    document.documentElement.dataset.theme = 'dark';
    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) schemeMeta.content = 'dark';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = '#0B0D10';
  }, []);

  const primaryCtaPath = isAuthenticated ? '/dashboard' : '/signup';
  const primaryCtaLabel = isAuthenticated ? 'Open dashboard' : 'Start building';

  const handleSelectStackCard = (frameworkKey) => {
    setActiveFramework(frameworkKey);
    const el = document.getElementById('workbench');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: t.bgCanvas,
          color: t.textPrimary,
          overflowX: 'hidden',
        }}
      >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SEO
        title="Backend Architecture Generator"
        description="Scaffold runnable backend repositories across Express, NestJS, Django, Spring Boot, Laravel, and ASP.NET Core with databases, CRUD models, and in-browser editing."
        keywords="backend generator, express, nestjs, django, spring boot, laravel, aspnet core, code generator"
      />

      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'rgba(11, 13, 16, 0.86)',
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${t.borderSubtle}`,
        }}
      >
        <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box
            component={Link}
            to="/"
            sx={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            <BrandMark size={24} showTag color={t.textPrimary} />
          </Box>

          <Box
            component="nav"
            aria-label="Primary"
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 4,
            }}
          >
            {[
              { label: 'Workbench', href: '#workbench' },
              { label: 'Workflow', href: '#workflow' },
              { label: 'Stacks', href: '#stacks' },
              { label: 'Templates', to: '/templates' },
            ].map((item) => (
              <Typography
                key={item.label}
                component={item.to ? Link : 'a'}
                {...(item.to ? { to: item.to } : { href: item.href })}
                sx={{
                  fontSize: '0.875rem',
                  fontWeight: 400,
                  color: t.textSecondary,
                  textDecoration: 'none',
                  transition: `color 140ms ${EASE_STANDARD}`,
                  '&:hover': { color: t.textPrimary },
                }}
              >
                {item.label}
              </Typography>
            ))}
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
            {isAuthenticated ? (
              <Button
                component={Link}
                to="/dashboard"
                variant="contained"
                size="small"
                sx={{
                  bgcolor: t.btnPrimaryBg,
                  color: t.btnPrimaryText,
                  borderRadius: '8px',
                  px: 2,
                  '&:hover': { bgcolor: t.btnPrimaryHover },
                }}
              >
                Open dashboard
              </Button>
            ) : (
              <>
                <Typography
                  component={Link}
                  to="/login"
                  sx={{
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: t.textSecondary,
                    textDecoration: 'none',
                    px: 1,
                    transition: `color 140ms ${EASE_STANDARD}`,
                    '&:hover': { color: t.textPrimary },
                  }}
                >
                  Sign in
                </Typography>
                <Button
                  component={Link}
                  to="/signup"
                  variant="contained"
                  size="small"
                  sx={{
                    bgcolor: t.btnPrimaryBg,
                    color: t.btnPrimaryText,
                    borderRadius: '8px',
                    px: 2,
                    '&:hover': { bgcolor: t.btnPrimaryHover },
                  }}
                >
                  Create account
                </Button>
              </>
            )}
          </Box>

          <IconButton
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, color: t.textPrimary }}
          >
            <MenuIcon size={20} strokeWidth={1.6} />
          </IconButton>
        </Container>
      </Box>

      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            backgroundColor: t.bgCanvas,
            color: t.textPrimary,
            borderLeft: `1px solid ${t.borderSubtle}`,
            p: 2.5,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <BrandMark size={22} color={t.textPrimary} />
          <IconButton aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} sx={{ color: t.textSecondary }}>
            <X size={20} strokeWidth={1.6} />
          </IconButton>
        </Box>
        <Stack spacing={1} sx={{ mb: 3 }}>
          {[
            { label: 'Workbench', href: '#workbench' },
            { label: 'Workflow', href: '#workflow' },
            { label: 'Stacks', href: '#stacks' },
            { label: 'Templates', to: '/templates' },
          ].map((item) => (
            <Box
              key={item.label}
              component={item.to ? Link : 'a'}
              {...(item.to ? { to: item.to } : { href: item.href })}
              onClick={() => setMobileMenuOpen(false)}
              sx={{
                display: 'block',
                py: 1.25,
                px: 1.5,
                borderRadius: '8px',
                color: t.textSecondary,
                textDecoration: 'none',
                fontSize: '0.9375rem',
                '&:hover': { bgcolor: t.bgRaised, color: t.textPrimary },
              }}
            >
              {item.label}
            </Box>
          ))}
        </Stack>
        <Stack spacing={1.5}>
          {isAuthenticated ? (
            <Button
              component={Link}
              to="/dashboard"
              fullWidth
              variant="contained"
              sx={{ bgcolor: t.btnPrimaryBg, color: t.btnPrimaryText, borderRadius: '8px' }}
            >
              Open dashboard
            </Button>
          ) : (
            <>
              <Button
                component={Link}
                to="/signup"
                fullWidth
                variant="contained"
                sx={{ bgcolor: t.btnPrimaryBg, color: t.btnPrimaryText, borderRadius: '8px' }}
              >
                Create account
              </Button>
              <Button
                component={Link}
                to="/login"
                fullWidth
                variant="outlined"
                sx={{ borderColor: t.borderDefault, color: t.textPrimary, borderRadius: '8px' }}
              >
                Sign in
              </Button>
            </>
          )}
        </Stack>
      </Drawer>

      <Box component="main" id="main-content" tabIndex={-1} sx={{ outline: 'none' }}>
        <Box
          component="section"
          sx={{
            minHeight: { lg: 'calc(100vh - 64px)' },
            display: 'flex',
            alignItems: 'center',
            py: { xs: 6, md: 10 },
            borderBottom: `1px solid ${t.borderSubtle}`,
          }}
        >
          <Container maxWidth="lg" sx={{ width: '100%' }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 5fr) minmax(0, 7fr)' },
                gap: { xs: 5, lg: 6 },
                alignItems: 'center',
              }}
            >
              <Box className="rkgn-enter" sx={{ minWidth: 0 }}>
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: '2.25rem', sm: '2.875rem', lg: '3.25rem' },
                    fontWeight: 500,
                    lineHeight: 1.08,
                    letterSpacing: '-0.03em',
                    color: t.textPrimary,
                    textWrap: 'balance',
                    mb: 2.5,
                  }}
                >
                  Generate runnable backend repositories in minutes
                </Typography>

                <Typography
                  sx={{
                    fontSize: { xs: '1rem', sm: '1.0625rem' },
                    lineHeight: 1.6,
                    color: t.textSecondary,
                    maxWidth: '46ch',
                    textWrap: 'pretty',
                    mb: 4,
                  }}
                >
                  Select your framework, wire MongoDB, PostgreSQL, or MySQL, model your data entities, and inspect every generated file in Monaco before downloading a clean ZIP.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 5 }}>
                  <Button
                    component={Link}
                    to={primaryCtaPath}
                    variant="contained"
                    size="large"
                    endIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                    sx={{
                      bgcolor: t.btnPrimaryBg,
                      color: t.btnPrimaryText,
                      borderRadius: '8px',
                      minHeight: 46,
                      px: 2.75,
                      fontWeight: 500,
                      '&:hover': { bgcolor: t.btnPrimaryHover },
                    }}
                  >
                    {primaryCtaLabel}
                  </Button>
                  <Button
                    component="a"
                    href="#stacks"
                    variant="outlined"
                    size="large"
                    sx={{
                      borderColor: t.borderDefault,
                      color: t.textPrimary,
                      backgroundColor: t.bgSurface,
                      borderRadius: '8px',
                      minHeight: 46,
                      px: 2.5,
                      fontWeight: 500,
                      '&:hover': {
                        borderColor: t.borderStrong,
                        backgroundColor: t.bgRaised,
                      },
                    }}
                  >
                    View supported stacks
                  </Button>
                </Stack>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    pt: 3,
                    borderTop: `1px solid ${t.borderSubtle}`,
                    gap: 2,
                  }}
                >
                  {[
                    { value: '6', label: 'Backend stacks' },
                    { value: '3', label: 'Database engines' },
                    { value: 'ZIP', label: 'Standard export' },
                  ].map((item) => (
                    <Box key={item.label}>
                      <Typography
                        className="tabular-nums"
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '1.125rem',
                          fontWeight: 500,
                          color: t.textPrimary,
                          lineHeight: 1.2,
                          mb: 0.5,
                        }}
                      >
                        {item.value}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8125rem', color: t.textMuted }}>
                        {item.label}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box className="rkgn-enter rkgn-enter-delay" sx={{ minWidth: 0 }}>
                <LandingWorkbench
                  activeFramework={activeFramework}
                  onSelectFramework={setActiveFramework}
                />
              </Box>
            </Box>
          </Container>
        </Box>

        <Box
          component="section"
          id="workflow"
          sx={{
            py: { xs: 9, md: 13 },
            scrollMarginTop: '76px',
            borderBottom: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgBase,
          }}
        >
          <Container maxWidth="lg">
            <Box sx={{ maxWidth: 620, mb: 6 }}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: '1.75rem', md: '2.375rem' },
                  fontWeight: 500,
                  letterSpacing: '-0.025em',
                  color: t.textPrimary,
                  mb: 1.5,
                  textWrap: 'balance',
                }}
              >
                From schema definition to runnable repository
              </Typography>
              <Typography sx={{ fontSize: '1rem', color: t.textSecondary, lineHeight: 1.6 }}>
                Every project follows a four-step pipeline that keeps folder conventions idiomatic to the framework you choose.
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
                border: `1px solid ${t.borderSubtle}`,
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: t.bgSurface,
                mb: 7,
              }}
            >
              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Box
                    key={item.step}
                    sx={{
                      p: 3,
                      borderRight: {
                        xs: 'none',
                        sm: idx % 2 === 0 ? `1px solid ${t.borderSubtle}` : 'none',
                        lg: idx < WORKFLOW_STEPS.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                      },
                      borderBottom: {
                        xs: idx < WORKFLOW_STEPS.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                        sm: idx < 2 ? `1px solid ${t.borderSubtle}` : 'none',
                        lg: 'none',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.75rem',
                          color: t.accentText,
                        }}
                      >
                        {item.step}
                      </Typography>
                      <Icon size={17} strokeWidth={1.5} color={t.textMuted} />
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: '1rem',
                        fontWeight: 500,
                        color: t.textPrimary,
                        mb: 1,
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, lineHeight: 1.55 }}>
                      {item.description}
                    </Typography>
                  </Box>
                );
              })}
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 7fr) minmax(0, 5fr)' },
                gap: 4,
                alignItems: 'stretch',
              }}
            >
              <Box
                className="rkgn-blueprint-grid"
                sx={{
                  borderRadius: '12px',
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgCanvas,
                  p: { xs: 2.5, sm: 3.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 3,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
                  <Typography sx={{ fontSize: '1.0625rem', fontWeight: 500, color: t.textPrimary }}>
                    Model: User
                  </Typography>

                  <Box
                    component="button"
                    type="button"
                    aria-pressed={crudEnabled}
                    onClick={() => setCrudEnabled((prev) => !prev)}
                    sx={{
                      appearance: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1.5,
                      py: 0.75,
                      borderRadius: '6px',
                      border: `1px solid ${crudEnabled ? t.accentBorder : t.borderDefault}`,
                      backgroundColor: crudEnabled ? t.accentSubtle : t.bgSurface,
                      color: crudEnabled ? t.textPrimary : t.textSecondary,
                      fontFamily: FONT_MONO,
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      transition: `background-color 140ms ${EASE_STANDARD}, border-color 140ms ${EASE_STANDARD}`,
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: crudEnabled ? t.positive : t.textMuted,
                      }}
                    />
                    Generate CRUD: {crudEnabled ? 'on' : 'off'}
                  </Box>
                </Box>

                <Box
                  sx={{
                    borderRadius: '8px',
                    border: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgSurface,
                    overflow: 'hidden',
                  }}
                >
                  {SCHEMA_FIELDS.map((field, index) => (
                    <Box
                      key={field.name}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '1.2fr 1fr auto',
                        alignItems: 'center',
                        px: 2,
                        py: 1.25,
                        borderBottom: index < SCHEMA_FIELDS.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                        gap: 1,
                      }}
                    >
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8125rem', color: t.textPrimary }}>
                        {field.name}
                      </Typography>
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.75rem', color: t.accentText }}>
                        {field.type}
                      </Typography>
                      <Stack direction="row" spacing={0.75}>
                        {field.required && (
                          <Box
                            component="span"
                            sx={{
                              px: 0.85,
                              py: 0.25,
                              borderRadius: '4px',
                              bgcolor: t.bgRaised,
                              border: `1px solid ${t.borderSubtle}`,
                              fontFamily: FONT_MONO,
                              fontSize: '0.6875rem',
                              color: t.textSecondary,
                            }}
                          >
                            required
                          </Box>
                        )}
                        {field.unique && (
                          <Box
                            component="span"
                            sx={{
                              px: 0.85,
                              py: 0.25,
                              borderRadius: '4px',
                              bgcolor: t.accentSubtle,
                              border: `1px solid ${t.accentBorder}`,
                              fontFamily: FONT_MONO,
                              fontSize: '0.6875rem',
                              color: t.accentText,
                            }}
                          >
                            unique
                          </Box>
                        )}
                      </Stack>
                    </Box>
                  ))}
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: '8px',
                    border: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgBase,
                  }}
                >
                  <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted, mb: 1.25 }}>
                    Generated endpoints
                  </Typography>
                  {crudEnabled ? (
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                        gap: 1,
                      }}
                    >
                      {[
                        { method: 'GET', path: '/api/users' },
                        { method: 'POST', path: '/api/users' },
                        { method: 'PUT', path: '/api/users/:id' },
                        { method: 'DELETE', path: '/api/users/:id' },
                      ].map((ep) => (
                        <Box
                          key={`${ep.method}-${ep.path}`}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.25,
                            fontFamily: FONT_MONO,
                            fontSize: '0.75rem',
                          }}
                        >
                          <Box
                            component="span"
                            sx={{
                              color:
                                ep.method === 'DELETE'
                                  ? t.danger
                                  : ep.method === 'POST'
                                    ? t.positive
                                    : t.accentText,
                              width: 48,
                            }}
                          >
                            {ep.method}
                          </Box>
                          <Box component="span" sx={{ color: t.textPrimary }}>
                            {ep.path}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.78rem', color: t.textSecondary }}>
                      Model schema only — no HTTP routes generated for User
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box
                sx={{
                  borderRadius: '12px',
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgSurface,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {[
                  {
                    icon: Terminal,
                    title: 'In-browser Monaco workbench',
                    body: 'Browse every folder, edit files directly, view inline syntax errors, and toggle automatic local saving before export.',
                  },
                  {
                    icon: Cpu,
                    title: 'Targeted file-level AI edits',
                    body: 'Describe a refactor, validation rule, or new route inside the editor and Gemini rewrites the active file in context.',
                  },
                  {
                    icon: GitBranch,
                    title: 'Standard conventions, zero runtime lock-in',
                    body: 'Every downloaded ZIP is plain source code with environment templates and README instructions ready for your Git repo.',
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <Box
                      key={item.title}
                      sx={{
                        p: 3,
                        flex: 1,
                        borderBottom: idx < 2 ? `1px solid ${t.borderSubtle}` : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1 }}>
                        <Icon size={17} strokeWidth={1.6} color={t.accentText} />
                        <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: t.textPrimary }}>
                          {item.title}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, lineHeight: 1.6 }}>
                        {item.body}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Container>
        </Box>

        <Box
          component="section"
          id="stacks"
          sx={{
            py: { xs: 6, md: 8 },
            scrollMarginTop: '76px',
            borderBottom: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgCanvas,
          }}
        >
          <Container maxWidth="lg">
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: '1.375rem', md: '1.625rem' },
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  color: t.textPrimary,
                  mb: 0.75,
                }}
              >
                Supported frameworks &amp; databases
              </Typography>
              <Typography sx={{ fontSize: '0.9rem', color: t.textSecondary }}>
                Click any framework to preview its generated output in the workbench above
              </Typography>
            </Box>

            <Box
              className="rkgn-marquee"
              role="region"
              aria-roledescription="carousel"
              aria-label="Supported backend frameworks and databases"
            >
              <Box className="rkgn-marquee-track">
                {[false, true].map((isClone) => (
                  <Box
                    key={isClone ? 'clone' : 'primary'}
                    className={isClone ? 'rkgn-marquee-clone' : undefined}
                    aria-hidden={isClone || undefined}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      pr: '12px',
                    }}
                  >
                    {CAROUSEL_ITEMS.map((item) => {
                      const isFramework = item.kind === 'framework';
                      const isSelected = isFramework && item.id === activeFramework;

                      const pillSx = {
                        appearance: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1.25,
                        height: 50,
                        px: 2,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: isSelected ? t.accentBorder : t.borderSubtle,
                        backgroundColor: isSelected ? t.accentSubtle : t.bgSurface,
                        color: t.textPrimary,
                        fontFamily: 'inherit',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                      };

                      const isDjango = item.id === 'django';

                      const inner = (
                        <>
                          <Box
                            sx={{
                              width: 30,
                              height: 30,
                              borderRadius: '7px',
                              backgroundColor: '#FFFFFF',
                              p: '3px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'hidden',
                              flexShrink: 0,
                            }}
                          >
                            <Box
                              sx={
                                isDjango
                                  ? {
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      overflow: 'hidden',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }
                                  : {
                                      width: '100%',
                                      height: '100%',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }
                              }
                            >
                              <Box
                                component="img"
                                src={STACK_LOGO_SRC[item.id]}
                                alt=""
                                width={24}
                                height={24}
                                decoding="async"
                                sx={
                                  isDjango
                                    ? {
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        transform: 'scale(1.12)',
                                        display: 'block',
                                      }
                                    : {
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                      }
                                }
                              />
                            </Box>
                          </Box>
                          <span>{item.label}</span>
                          <Typography
                            component="span"
                            sx={{
                              fontFamily: FONT_MONO,
                              fontSize: '0.7rem',
                              color: isSelected ? t.accentText : t.textMuted,
                            }}
                          >
                            {item.sub}
                          </Typography>
                        </>
                      );

                      if (!isClone && isFramework) {
                        return (
                          <Box
                            key={item.id}
                            component="button"
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleSelectStackCard(item.id)}
                            sx={{
                              ...pillSx,
                              cursor: 'pointer',
                              '&:hover': {
                                borderColor: isSelected ? t.accent : t.borderDefault,
                                backgroundColor: isSelected ? t.accentSubtle : t.bgRaised,
                              },
                            }}
                          >
                            {inner}
                          </Box>
                        );
                      }

                      return (
                        <Box key={`${isClone ? 'c-' : ''}${item.id}`} component="span" sx={pillSx}>
                          {inner}
                        </Box>
                      );
                    })}
                  </Box>
                ))}
              </Box>
            </Box>
          </Container>
        </Box>

        <Box component="section" sx={{ py: { xs: 8, md: 11 }, backgroundColor: t.bgBase }}>
          <Container maxWidth="lg">
            <Box
              className="rkgn-blueprint-grid"
              sx={{
                borderRadius: '16px',
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgSurface,
                p: { xs: 3.5, sm: 5, md: 6 },
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: { xs: 'flex-start', md: 'center' },
                justifyContent: 'space-between',
                gap: 4,
              }}
            >
              <Box sx={{ maxWidth: 540 }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontSize: { xs: '1.625rem', md: '2rem' },
                    fontWeight: 500,
                    letterSpacing: '-0.025em',
                    color: t.textPrimary,
                    mb: 1.25,
                  }}
                >
                  Start your next service without the setup boilerplate
                </Typography>
                <Typography sx={{ fontSize: '0.9375rem', color: t.textSecondary, lineHeight: 1.6 }}>
                  Sign in with email, Google, or GitHub to configure models, preview code in Monaco, and download your repository.
                </Typography>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
                <Button
                  component={Link}
                  to={primaryCtaPath}
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={17} strokeWidth={1.75} />}
                  sx={{
                    bgcolor: t.btnPrimaryBg,
                    color: t.btnPrimaryText,
                    borderRadius: '8px',
                    minHeight: 46,
                    px: 2.75,
                    '&:hover': { bgcolor: t.btnPrimaryHover },
                  }}
                >
                  {primaryCtaLabel}
                </Button>
                <Button
                  component="a"
                  href="https://github.com/omar-abdelrady63/RKGN"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: t.borderDefault,
                    color: t.textPrimary,
                    borderRadius: '8px',
                    minHeight: 46,
                    px: 2.5,
                    '&:hover': { borderColor: t.borderStrong, bgcolor: t.bgRaised },
                  }}
                >
                  View on GitHub
                </Button>
              </Stack>
            </Box>
          </Container>
        </Box>
      </Box>

      <Box
        component="footer"
        sx={{
          py: 4,
          borderTop: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BrandMark size={20} color={t.textPrimary} />
            <Typography sx={{ fontSize: '0.8125rem', color: t.textMuted }}>
              Backend architecture generator
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: '0.8125rem', color: t.textMuted }}>
              © {new Date().getFullYear()} RKGN
            </Typography>
            <Typography sx={{ fontSize: '0.8125rem', color: t.textMuted }}>
              Built by{' '}
              <Box
                component="a"
                href="https://new-portfolio-seven-blue.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: t.textSecondary,
                  textDecoration: 'none',
                  '&:hover': { color: t.textPrimary },
                }}
              >
                Omar Abdelrady
              </Box>
            </Typography>
          </Box>
        </Container>
      </Box>
      </Box>
    </ThemeProvider>
  );
}
