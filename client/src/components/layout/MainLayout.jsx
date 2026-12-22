import { useState, useContext } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  useMediaQuery,
  Avatar,
  Drawer,
  Tooltip,
  useTheme,
} from '@mui/material';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu as MenuIcon,
  FolderKanban,
  LayoutGrid,
  Plus,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { EASE_STANDARD, FONT_MONO } from '../../theme/tokens';
import AuthContext from '../../context/AuthContext';
import ColorModeContext from '../../context/ColorModeContext';
import CookieConsentContext from '../../context/CookieConsentContext';
import BrandMark from '../common/BrandMark';
import { GitHubMark } from '../common/BrandIcons';
import { LEGAL_LINKS } from '../../data/legalDocuments';

const SIDEBAR_WIDTH = 236;
const AUTH_PATHS = ['/login', '/signup', '/verify-email', '/forgot-password', '/reset-password', '/auth/success'];

export default function MainLayout() {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const { mode, toggleColorMode } = useContext(ColorModeContext);
  const { openPreferences } = useContext(CookieConsentContext);
  const theme = useTheme();
  const tokens = theme.palette.rkgn;
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthRoute = AUTH_PATHS.some((p) => location.pathname.startsWith(p));
  const isShareRoute = location.pathname.startsWith('/share/');
  const isIdeRoute =
    location.pathname.startsWith('/project/') && !location.pathname.endsWith('/edit');
  const showWorkspaceShell = isAuthenticated && !isAuthRoute && !isShareRoute;

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  const navGroups = [
    {
      label: 'WORKSPACE',
      items: [
        {
          label: 'Projects',
          to: '/dashboard',
          icon: FolderKanban,
          match: (p) => p === '/dashboard' || p.startsWith('/project/'),
        },
        {
          label: 'Templates',
          to: '/templates',
          icon: LayoutGrid,
          match: (p) => p === '/templates',
        },
      ],
    },
    {
      label: 'ACCOUNT',
      items: [
        { label: 'Profile', to: '/profile', icon: User, match: (p) => p === '/profile' },
        { label: 'Settings', to: '/settings', icon: Settings, match: (p) => p === '/settings' },
      ],
    },
  ];

  const sidebarContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: tokens.bgCanvas,
        color: tokens.textPrimary,
      }}
    >
      <Box
        sx={{
          height: 56,
          px: 2.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${tokens.borderDefault}`,
          flexShrink: 0,
        }}
      >
        <Box
          component={Link}
          to="/"
          onClick={() => setMobileOpen(false)}
          sx={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          <BrandMark size={20} showTag color={tokens.textPrimary} />
        </Box>
        {isMobile && (
          <IconButton
            aria-label="Close sidebar"
            size="small"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} strokeWidth={1.6} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 1.5, borderBottom: `1px solid ${tokens.borderSubtle}` }}>
        <Button
          component={Link}
          to="/create"
          aria-current={location.pathname === '/create' ? 'page' : undefined}
          onClick={() => setMobileOpen(false)}
          variant="contained"
          fullWidth
          startIcon={<Plus size={15} strokeWidth={2} />}
          sx={{
            justifyContent: 'center',
            minHeight: 38,
            fontSize: '0.84rem',
          }}
        >
          New project
        </Button>
      </Box>

      <Box
        component="nav"
        aria-label="Workspace navigation"
        sx={{ flexGrow: 1, py: 2, overflowY: 'auto' }}
      >
        {navGroups.map((group, groupIndex) => (
          <Box key={group.label} sx={{ mt: groupIndex === 0 ? 0 : 3 }}>
            <Typography
              sx={{
                px: 2.25,
                mb: 0.9,
                fontFamily: FONT_MONO,
                fontSize: '0.6875rem',
                fontWeight: 500,
                letterSpacing: '0.08em',
                color: tokens.textMuted,
              }}
            >
              {group.label}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.match(location.pathname);
                return (
                  <Box
                    key={item.to}
                    component={Link}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    sx={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      height: 38,
                      px: 2.25,
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                      fontWeight: active ? 600 : 400,
                      color: active ? tokens.textPrimary : tokens.textSecondary,
                      backgroundColor: active ? tokens.bgRaised : 'transparent',
                      transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                      ...(active
                        ? {
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: '2px',
                              backgroundColor: tokens.accent,
                            },
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              left: '4px',
                              top: 0,
                              bottom: 0,
                              width: '1px',
                              backgroundColor: tokens.accent,
                            },
                          }
                        : {
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              top: 11,
                              bottom: 11,
                              width: '1px',
                              backgroundColor: 'transparent',
                              transition: `background-color 140ms ${EASE_STANDARD}`,
                            },
                          }),
                      '&:hover': {
                        backgroundColor: active ? tokens.bgRaised : tokens.bgBase,
                        color: tokens.textPrimary,
                        '&::before': {
                          backgroundColor: active ? tokens.accent : tokens.borderStrong,
                        },
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 17,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: active ? tokens.accentText : tokens.textMuted,
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={15} strokeWidth={1.7} />
                    </Box>
                    <span>{item.label}</span>
                  </Box>
                );
              })}
            </Box>
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          borderTop: `1px solid ${tokens.borderSubtle}`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ px: 1.25, py: 1, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <Box
            component="button"
            type="button"
            onClick={toggleColorMode}
            sx={{
              appearance: 'none',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              height: 34,
              px: 1.25,
              borderRadius: '4px',
              border: 'none',
              backgroundColor: 'transparent',
              color: tokens.textSecondary,
              fontFamily: 'inherit',
              fontSize: '0.84rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
              '&:hover': { backgroundColor: tokens.bgRaised, color: tokens.textPrimary },
            }}
          >
            <Box sx={{ width: 17, display: 'inline-flex', justifyContent: 'center', color: tokens.textMuted }}>
              {mode === 'dark' ? <Sun size={15} strokeWidth={1.6} /> : <Moon size={15} strokeWidth={1.6} />}
            </Box>
            <span>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </Box>

          <Box
            component="a"
            href="https://github.com/omar-abdelrady63/RKGN"
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              height: 34,
              px: 1.25,
              borderRadius: '4px',
              color: tokens.textSecondary,
              textDecoration: 'none',
              fontSize: '0.84rem',
              transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
              '&:hover': { backgroundColor: tokens.bgRaised, color: tokens.textPrimary },
            }}
          >
            <Box sx={{ width: 17, display: 'inline-flex', justifyContent: 'center', color: tokens.textMuted }}>
              <GitHubMark size={15} />
            </Box>
            <span>GitHub repo</span>
          </Box>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1,
            borderTop: `1px solid ${tokens.borderSubtle}`,
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 1.5,
            rowGap: 0.5,
            fontFamily: FONT_MONO,
            fontSize: '0.6875rem',
          }}
        >
          {LEGAL_LINKS.map((item) => (
            <Box
              key={item.key}
              component={Link}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              sx={{
                color: tokens.textMuted,
                textDecoration: 'none',
                '&:hover': { color: tokens.textPrimary },
              }}
            >
              {item.shortLabel}
            </Box>
          ))}
          <Box
            component="button"
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openPreferences();
            }}
            sx={{
              appearance: 'none',
              border: 'none',
              background: 'none',
              p: 0,
              fontFamily: 'inherit',
              fontSize: 'inherit',
              color: tokens.textMuted,
              cursor: 'pointer',
              '&:hover': { color: tokens.textPrimary },
            }}
          >
            Cookies
          </Box>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: `1px solid ${tokens.borderSubtle}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box
            component={Link}
            to="/profile"
            onClick={() => setMobileOpen(false)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.1,
              minWidth: 0,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Avatar
              alt={user?.username}
              src={user?.avatar}
              sx={{
                width: 28,
                height: 28,
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontFamily: FONT_MONO,
                bgcolor: tokens.bgRaised,
                color: tokens.textPrimary,
                border: `1px solid ${tokens.borderDefault}`,
              }}
            >
              {user?.username?.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  color: tokens.textPrimary,
                  lineHeight: 1.25,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.username || 'Developer'}
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.6875rem',
                  color: tokens.textMuted,
                  lineHeight: 1.25,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.email || ''}
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Sign out">
            <IconButton
              aria-label="Sign out"
              size="small"
              onClick={handleLogout}
              sx={{ color: tokens.textMuted, '&:hover': { color: tokens.danger, bgcolor: tokens.dangerSubtle } }}
            >
              <LogOut size={15} strokeWidth={1.6} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );

  if (isShareRoute) {
    return <Outlet />;
  }

  if (showWorkspaceShell) {
    return (
      <Box
        sx={{
          display: 'flex',
          minHeight: '100vh',
          backgroundColor: tokens.bgBase,
          color: tokens.textPrimary,
        }}
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', md: 'block' },
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            borderRight: `1px solid ${tokens.borderDefault}`,
            position: 'sticky',
            top: 0,
            height: '100vh',
          }}
        >
          {sidebarContent}
        </Box>

        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH },
          }}
        >
          {sidebarContent}
        </Drawer>

        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
          }}
        >
          <AppBar position="sticky" sx={{ display: { xs: 'block', md: 'none' } }}>
            <Toolbar sx={{ minHeight: 56, px: 2, justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <IconButton
                  aria-label="Open navigation menu"
                  edge="start"
                  onClick={() => setMobileOpen(true)}
                  size="small"
                >
                  <MenuIcon size={19} strokeWidth={1.6} />
                </IconButton>
                <Box component={Link} to="/dashboard" sx={{ textDecoration: 'none', display: 'inline-flex' }}>
                  <BrandMark size={19} color={tokens.textPrimary} />
                </Box>
              </Box>
              <IconButton
                aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                size="small"
                onClick={toggleColorMode}
              >
                {mode === 'dark' ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
              </IconButton>
            </Toolbar>
          </AppBar>

          <Box
            component="main"
            id="main-content"
            tabIndex={-1}
            sx={{
              flexGrow: 1,
              width: '100%',
              maxWidth: isIdeRoute ? '100%' : 1440,
              mx: 'auto',
              px: isIdeRoute ? 0 : { xs: 2, sm: 3, md: 4 },
              py: isIdeRoute ? 0 : { xs: 2.5, md: 3.5 },
              display: 'flex',
              flexDirection: 'column',
              outline: 'none',
            }}
          >
            <Outlet />
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: tokens.bgBase,
        color: tokens.textPrimary,
      }}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppBar position="sticky">
        <Toolbar
          sx={{
            minHeight: 56,
            maxWidth: 1360,
            width: '100%',
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            justifyContent: 'space-between',
          }}
        >
          <Box component={Link} to="/" sx={{ textDecoration: 'none', display: 'inline-flex', flexShrink: 0 }}>
            <BrandMark size={20} showTag={!isMobile} color={tokens.textPrimary} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 } }}>
            {location.pathname !== '/templates' && (
              <Button component={Link} to="/templates" variant="text" size="small">
                Templates
              </Button>
            )}
            <IconButton
              aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              size="small"
              onClick={toggleColorMode}
            >
              {mode === 'dark' ? <Sun size={16} strokeWidth={1.6} /> : <Moon size={16} strokeWidth={1.6} />}
            </IconButton>
            {location.pathname !== '/login' && (
              <Button component={Link} to="/login" variant="text" size="small">
                Sign in
              </Button>
            )}
            {location.pathname !== '/signup' && (
              <Button component={Link} to="/signup" variant="contained" size="small">
                Create account
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', outline: 'none' }}
      >
        <Outlet />
      </Box>

      {!isAuthRoute && (
        <Box
          component="footer"
          sx={{
            borderTop: `1px solid ${tokens.borderSubtle}`,
            backgroundColor: tokens.bgCanvas,
            px: { xs: 2, sm: 3 },
            py: 2,
          }}
        >
          <Box
            sx={{
              maxWidth: 1360,
              mx: 'auto',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <BrandMark size={16} color={tokens.textPrimary} />
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: { xs: 2, sm: 3 },
                fontFamily: FONT_MONO,
                fontSize: '0.72rem',
              }}
            >
              {LEGAL_LINKS.map((item) => (
                <Box
                  key={item.key}
                  component={Link}
                  to={item.path}
                  sx={{ color: tokens.textSecondary, textDecoration: 'none', '&:hover': { color: tokens.textPrimary } }}
                >
                  {item.label}
                </Box>
              ))}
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
                  color: tokens.textSecondary,
                  cursor: 'pointer',
                  '&:hover': { color: tokens.textPrimary },
                }}
              >
                Cookie preferences
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
