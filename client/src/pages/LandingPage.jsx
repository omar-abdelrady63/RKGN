import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Stack,
  Drawer,
  IconButton,
  useTheme,
} from '@mui/material';
import { ArrowRight, Menu as MenuIcon, X, Sun, Moon } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import ColorModeContext from '../context/ColorModeContext';
import CookieConsentContext from '../context/CookieConsentContext';
import SEO from '../components/SEO';
import BrandMark from '../components/common/BrandMark';
import LandingWorkbench from '../components/landing/LandingWorkbench';
import { STACK_CATALOG } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../theme/tokens';

const PIPELINE_STEPS = [
  {
    key: 'stack',
    wavelength: 'cyan',
    title: 'Choose runtime & database',
    detail:
      'Pair Express, NestJS, Django, Spring Boot, Laravel, or ASP.NET Core with MongoDB, PostgreSQL, or MySQL. Drivers and env files wire automatically.',
  },
  {
    key: 'models',
    wavelength: 'emerald',
    title: 'Model entities & CRUD',
    detail:
      'Declare fields, types, defaults, unique and required rules. Toggle automatic CRUD routes and controllers per entity.',
  },
  {
    key: 'ide',
    wavelength: 'amber',
    title: 'Edit & AI-iterate in Monaco',
    detail:
      'Inspect every generated file in the browser IDE with syntax checking and targeted single-file or whole-project Gemini edits.',
  },
  {
    key: 'ship',
    wavelength: 'orange',
    title: 'Snapshot, share, or export',
    detail:
      'Restore blueprint versions, mint expiring read-only share links, download a clean ZIP archive, or push directly to GitHub.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useContext(AuthContext);
  const { mode, toggleColorMode } = useContext(ColorModeContext);
  const { openPreferences } = useContext(CookieConsentContext);
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [activeFramework, setActiveFramework] = useState(STACK_CATALOG[0].framework);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryCtaPath = isAuthenticated ? '/dashboard' : '/signup';
  const primaryCtaLabel = isAuthenticated ? 'Open dashboard' : 'Start building';

  const handleInspectStack = (frameworkKey) => {
    setActiveFramework(frameworkKey);
    const el = document.getElementById('workbench');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: t.bgBase,
        color: t.textPrimary,
        overflowX: 'clip',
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

      {/* Sticky 56px Calibrated Header */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, sm: 3, lg: 4 },
          backgroundColor: t.bgCanvas,
          borderBottom: `1px solid ${t.borderDefault}`,
        }}
      >
        <Box
          component={Link}
          to="/"
          sx={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          <BrandMark size={20} showTag color={t.textPrimary} />
        </Box>

        <Box
          component="nav"
          aria-label="Primary"
          sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 3.5 }}
        >
          {[
            { label: 'Workbench', href: '#workbench' },
            { label: 'Pipeline', href: '#pipeline' },
            { label: 'Stacks', href: '#stacks' },
            { label: 'Templates', to: '/templates' },
          ].map((item) => (
            <Typography
              key={item.label}
              component={item.to ? Link : 'a'}
              {...(item.to ? { to: item.to } : { href: item.href })}
              sx={{
                fontSize: '0.84rem',
                fontWeight: 500,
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

        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.25 }}>
          <IconButton
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            size="small"
            onClick={toggleColorMode}
          >
            {mode === 'dark' ? <Sun size={16} strokeWidth={1.6} /> : <Moon size={16} strokeWidth={1.6} />}
          </IconButton>

          {isAuthenticated ? (
            <Button component={Link} to="/dashboard" variant="contained" size="small">
              Open dashboard
            </Button>
          ) : (
            <>
              <Button component={Link} to="/login" variant="text" size="small">
                Sign in
              </Button>
              <Button component={Link} to="/signup" variant="contained" size="small">
                Start building
              </Button>
            </>
          )}
        </Box>

        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 0.75 }}>
          <IconButton
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            size="small"
            onClick={toggleColorMode}
          >
            {mode === 'dark' ? <Sun size={16} strokeWidth={1.6} /> : <Moon size={16} strokeWidth={1.6} />}
          </IconButton>
          <IconButton
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            size="small"
          >
            <MenuIcon size={20} strokeWidth={1.6} />
          </IconButton>
        </Box>
      </Box>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            backgroundColor: t.bgCanvas,
            color: t.textPrimary,
            borderLeft: `1px solid ${t.borderDefault}`,
            p: 2.5,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <BrandMark size={20} showTag color={t.textPrimary} />
          <IconButton aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} size="small">
            <X size={19} strokeWidth={1.6} />
          </IconButton>
        </Box>
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          {[
            { label: 'Workbench', href: '#workbench' },
            { label: 'Pipeline', href: '#pipeline' },
            { label: 'Stacks', href: '#stacks' },
            { label: 'Templates', to: '/templates' },
          ].map((item) => (
            <Box
              key={item.label}
              component={item.to ? Link : 'a'}
              {...(item.to ? { to: item.to } : { href: item.href })}
              onClick={() => setMobileMenuOpen(false)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 44,
                px: 1.5,
                color: t.textSecondary,
                textDecoration: 'none',
                fontSize: '0.9375rem',
                borderBottom: `1px solid ${t.borderSubtle}`,
                '&:hover': { color: t.textPrimary },
              }}
            >
              {item.label}
            </Box>
          ))}
        </Stack>
        <Stack spacing={1.25}>
          {isAuthenticated ? (
            <Button component={Link} to="/dashboard" fullWidth variant="contained" size="large">
              Open dashboard
            </Button>
          ) : (
            <>
              <Button component={Link} to="/signup" fullWidth variant="contained" size="large">
                Start building
              </Button>
              <Button component={Link} to="/login" fullWidth variant="outlined" size="large">
                Sign in
              </Button>
            </>
          )}
        </Stack>
      </Drawer>

      <Box component="main" id="main-content" tabIndex={-1} sx={{ outline: 'none' }}>
        {/* First Viewport Thesis — Split Along Off-Centre Calibrated Rail */}
        <Box
          component="section"
          className="rkgn-continuum"
          sx={{
            minHeight: { lg: 'calc(100vh - 56px)' },
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 5fr) minmax(0, 7fr)' },
            borderBottom: `1px solid ${t.borderDefault}`,
          }}
        >
          {/* Left Specification Column */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              px: { xs: 2.5, sm: 4, lg: 5 },
              py: { xs: 6, md: 7, lg: 8 },
              borderRight: { xs: 'none', lg: `1px solid ${t.borderDefault}` },
              borderBottom: { xs: `1px solid ${t.borderDefault}`, lg: 'none' },
            }}
          >
            <Box sx={{ my: { lg: 'auto' } }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.25rem', sm: '2.9rem', lg: '3.25rem' },
                  fontWeight: 600,
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                  color: t.textPrimary,
                  textWrap: 'balance',
                  mb: 2.5,
                }}
              >
                Backend repos from spec, not boilerplate.
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: '0.96rem', sm: '1.02rem' },
                  lineHeight: 1.6,
                  color: t.textSecondary,
                  maxWidth: '46ch',
                  mb: 4,
                }}
              >
                Pick a framework, pair MongoDB, PostgreSQL, or MySQL, define CRUD models, and inspect every generated file in Monaco before exporting a ZIP or pushing to GitHub.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  component={Link}
                  to={primaryCtaPath}
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={16} strokeWidth={2} />}
                >
                  {primaryCtaLabel}
                </Button>
                <Button component={Link} to="/templates" variant="outlined" size="large">
                  Browse templates
                </Button>
              </Stack>
            </Box>

            {/* Hairline Telemetry Strip */}
            <Box
              sx={{
                mt: { xs: 5, lg: 6 },
                pt: 2.5,
                borderTop: `1px solid ${t.borderSubtle}`,
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 2,
              }}
            >
              {[
                { label: 'FRAMEWORKS', value: '6 stacks' },
                { label: 'DATABASES', value: 'Mongo · PG · MySQL' },
                { label: 'EDITOR', value: 'Monaco + Gemini AI' },
                { label: 'EXPORT', value: 'ZIP & GitHub PAT' },
              ].map((stat) => (
                <Box key={stat.label}>
                  <Typography
                    sx={{
                      fontFamily: FONT_MONO,
                      fontSize: '0.67rem',
                      letterSpacing: '0.07em',
                      color: t.textMuted,
                      mb: 0.35,
                    }}
                  >
                    {stat.label}
                  </Typography>
                  <Typography
                    className="tabular-nums"
                    sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}
                  >
                    {stat.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Right Live Specimen Workbench */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: { xs: 2, sm: 3, lg: 4.5 },
              py: { xs: 4, md: 6 },
              backgroundColor: t.bgBase,
            }}
          >
            <LandingWorkbench
              activeFramework={activeFramework}
              onSelectFramework={setActiveFramework}
            />
          </Box>
        </Box>

        {/* Section 2 — Calibrated 4-Stage Pipeline */}
        <Box
          id="pipeline"
          component="section"
          sx={{
            borderBottom: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgSurface,
          }}
        >
          <Box sx={{ px: { xs: 2.5, sm: 4, lg: 5 }, py: { xs: 5, md: 7 } }}>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '1.5rem', md: '1.85rem' },
                fontWeight: 600,
                letterSpacing: '-0.025em',
                color: t.textPrimary,
                mb: 4,
              }}
            >
              From specification to runnable repository
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(4, minmax(0, 1fr))',
                },
                borderTop: `1px solid ${t.borderDefault}`,
                borderLeft: `1px solid ${t.borderSubtle}`,
              }}
            >
              {PIPELINE_STEPS.map((step) => {
                const lineColor = t.spectrum[step.wavelength];
                return (
                  <Box
                    key={step.key}
                    sx={{
                      p: 3,
                      borderRight: `1px solid ${t.borderSubtle}`,
                      borderBottom: { xs: `1px solid ${t.borderSubtle}`, lg: 'none' },
                      position: 'relative',
                    }}
                  >
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 32,
                        height: '2px',
                        backgroundColor: lineColor,
                        mb: 2.5,
                      }}
                    />
                    <Typography
                      sx={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: t.textPrimary,
                        mb: 1,
                      }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '0.86rem',
                        lineHeight: 1.58,
                        color: t.textSecondary,
                      }}
                    >
                      {step.detail}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* Section 3 — Interactive Stack Matrix Table */}
        <Box
          id="stacks"
          component="section"
          sx={{
            borderBottom: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgBase,
            px: { xs: 2.5, sm: 4, lg: 5 },
            py: { xs: 5, md: 7 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: { xs: 'flex-start', sm: 'flex-end' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              mb: 3.5,
            }}
          >
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '1.5rem', md: '1.85rem' },
                fontWeight: 600,
                letterSpacing: '-0.025em',
                color: t.textPrimary,
              }}
            >
              Supported stack matrix
            </Typography>
            <Button component={Link} to="/templates" variant="outlined" size="small">
              View starter templates
            </Button>
          </Box>

          <Box
            sx={{
              border: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgSurface,
            }}
          >
            {/* Desktop Column Header */}
            <Box
              sx={{
                display: { xs: 'none', md: 'grid' },
                gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1.2fr) 120px',
                alignItems: 'center',
                px: 2.5,
                py: 1.25,
                borderBottom: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgCanvas,
                fontFamily: FONT_MONO,
                fontSize: '0.68rem',
                letterSpacing: '0.07em',
                color: t.textMuted,
              }}
            >
              <span>FRAMEWORK</span>
              <span>RUNTIME</span>
              <span>DATA LAYER</span>
              <span>ENGINES</span>
              <span style={{ textAlign: 'right' }}>SPECIMEN</span>
            </Box>

            {STACK_CATALOG.map((stack, idx) => {
              const lineColor = getStackColor(stack.framework, mode);
              const isSelected = activeFramework === stack.framework;
              return (
                <Box
                  key={stack.framework}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr auto',
                      md: 'minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1.2fr) 120px',
                    },
                    alignItems: 'center',
                    gap: { xs: 1.5, md: 2 },
                    px: 2.5,
                    py: 1.75,
                    borderBottom: idx < STACK_CATALOG.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                    borderLeft: `2px solid ${isSelected ? lineColor : 'transparent'}`,
                    backgroundColor: isSelected ? t.bgRaised : 'transparent',
                    transition: `background-color 140ms ${EASE_STANDARD}`,
                    '&:hover': { backgroundColor: t.bgRaised },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                    <Box sx={{ width: '2px', height: 22, backgroundColor: lineColor, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color: t.textPrimary }}>
                        {stack.frameworkLabel}
                      </Typography>
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                        {stack.languageLabel} · {stack.ext}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    sx={{
                      display: { xs: 'none', md: 'block' },
                      fontFamily: FONT_MONO,
                      fontSize: '0.78rem',
                      color: t.textSecondary,
                    }}
                  >
                    {stack.runtime}
                  </Typography>

                  <Typography
                    sx={{
                      display: { xs: 'none', md: 'block' },
                      fontFamily: FONT_MONO,
                      fontSize: '0.78rem',
                      color: t.textSecondary,
                    }}
                  >
                    {stack.orm}
                  </Typography>

                  <Typography
                    sx={{
                      display: { xs: 'none', md: 'block' },
                      fontFamily: FONT_MONO,
                      fontSize: '0.74rem',
                      color: t.textMuted,
                    }}
                  >
                    MongoDB · PG · MySQL
                  </Typography>

                  <Box sx={{ textAlign: 'right' }}>
                    <Button
                      size="small"
                      variant={isSelected ? 'contained' : 'outlined'}
                      onClick={() => handleInspectStack(stack.framework)}
                    >
                      Inspect
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Section 4 — Closing Band */}
        <Box
          component="section"
          className="rkgn-continuum"
          sx={{
            px: { xs: 2.5, sm: 4, lg: 5 },
            py: { xs: 6, md: 8 },
            backgroundColor: t.bgCanvas,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Box>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '1.5rem', md: '2rem' },
                fontWeight: 600,
                letterSpacing: '-0.025em',
                color: t.textPrimary,
                mb: 0.75,
              }}
            >
              Ready to scaffold your next backend?
            </Typography>
            <Typography sx={{ fontSize: '0.94rem', color: t.textSecondary }}>
              Start from a blank specification or pick a curated starter blueprint.
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <Button
              component={Link}
              to={primaryCtaPath}
              variant="contained"
              size="large"
              endIcon={<ArrowRight size={16} strokeWidth={2} />}
            >
              {primaryCtaLabel}
            </Button>
            <Button component={Link} to="/templates" variant="outlined" size="large">
              Explore templates
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* Minimal Footer */}
      <Box
        component="footer"
        sx={{
          px: { xs: 2.5, sm: 4, lg: 5 },
          py: 2.5,
          borderTop: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <BrandMark size={18} showTag color={t.textPrimary} />
        <Stack
          direction="row"
          flexWrap="wrap"
          useFlexGap
          sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', gap: { xs: 2, sm: 3 }, alignItems: 'center' }}
        >
          <Typography
            component={Link}
            to="/templates"
            sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
          >
            Templates
          </Typography>
          <Typography
            component={Link}
            to="/terms-of-service"
            sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
          >
            Terms of Service
          </Typography>
          <Typography
            component={Link}
            to="/terms-and-conditions"
            sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
          >
            Terms &amp; Conditions
          </Typography>
          <Typography
            component={Link}
            to="/privacy-policy"
            sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
          >
            Privacy Policy
          </Typography>
          <Box
            component="button"
            type="button"
            onClick={openPreferences}
            sx={{
              appearance: 'none',
              border: 'none',
              background: 'none',
              p: 0,
              fontFamily: 'inherit',
              fontSize: 'inherit',
              color: t.textSecondary,
              cursor: 'pointer',
              '&:hover': { color: t.textPrimary },
            }}
          >
            Cookie preferences
          </Box>
          <Typography
            component="a"
            href="https://github.com/omar-abdelrady63/RKGN"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
          >
            GitHub
          </Typography>
          <Typography component="span" sx={{ color: t.textMuted }}>
            MIT License
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}
