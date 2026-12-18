import { useState, useMemo, useContext, useEffect } from 'react';
import {
  ThemeProvider,
  CssBaseline,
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
} from '@mui/material';
import { createTheme } from '@mui/material/styles';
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
import { getDesignTokens } from '../../theme/theme';
import { getTokens, EASE_STANDARD, FONT_MONO } from '../../theme/tokens';
import AuthContext from '../../context/AuthContext';
import ColorModeContext from '../../context/ColorModeContext';
import BrandMark from '../common/BrandMark';
import { GitHubMark } from '../common/BrandIcons';

const SIDEBAR_WIDTH = 248;
const AUTH_PATHS = ['/login', '/signup', '/verify-email', '/forgot-password', '/reset-password', '/auth/success'];

export default function MainLayout() {
  const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'dark');
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);
  const tokens = useMemo(() => getTokens(mode), [mode]);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const isAuthRoute = AUTH_PATHS.some((p) => location.pathname.startsWith(p));
  const isShareRoute = location.pathname.startsWith('/share/');
  const isIdeRoute =
    location.pathname.startsWith('/project/') && !location.pathname.endsWith('/edit');
  const showWorkspaceShell = isAuthenticated && !isAuthRoute && !isShareRoute;

  useEffect(() => {
    const resolvedTheme = mode === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = resolvedTheme;
    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) schemeMeta.content = resolvedTheme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = resolvedTheme === 'light' ? '#F8F9FB' : '#0B0D10';
  }, [mode]);

  const colorMode = useMemo(
    () => ({
      mode,
      toggleColorMode: () => {
        setMode((prevMode) => {
          const newMode = prevMode === 'light' ? 'dark' : 'light';
          localStorage.setItem('themeMode', newMode);
          return newMode;
        });
      },
    }),
    [mode]
  );

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { label: 'Projects', to: '/dashboard', icon: FolderKanban, match: (p) => p === '/dashboard' || p.startsWith('/project/') },
        { label: 'Templates', to: '/templates', icon: LayoutGrid, match: (p) => p === '/templates' },
      ],
    },
    {
      label: 'Account',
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
          borderBottom: `1px solid ${tokens.borderSubtle}`,
          flexShrink: 0,
        }}
      >
        <Box
          component={Link}
          to="/"
          onClick={() => setMobileOpen(false)}
          sx={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          <BrandMark size={22} showTag color={tokens.textPrimary} />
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

      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Button
          component={Link}
          to="/create"
          aria-current={location.pathname === '/create' ? 'page' : undefined}
          onClick={() => setMobileOpen(false)}
          variant="contained"
          fullWidth
          startIcon={<Plus size={16} strokeWidth={1.75} />}
          sx={{
            justifyContent: 'center',
            minHeight: 36,
            fontSize: '0.84rem',
          }}
        >
          New project
        </Button>
      </Box>

      <Box component="nav" aria-label="Workspace navigation" sx={{ flexGrow: 1, px: 1.5, py: 1, overflowY: 'auto' }}>
        {navGroups.map((group, groupIndex) => (
          <Box key={group.label} sx={{ mt: groupIndex === 0 ? 1.5 : 3 }}>
            <Typography
              sx={{
                px: 1.25,
                mb: 0.75,
                fontSize: '0.75rem',
                fontWeight: 500,
                color: tokens.textMuted,
              }}
            >
              {group.label}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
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
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      height: 36,
                      px: 1.25,
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                      fontWeight: active ? 500 : 400,
                      color: active ? tokens.textPrimary : tokens.textSecondary,
                      backgroundColor: active ? tokens.bgRaised : 'transparent',
                      border: '1px solid',
                      borderColor: active ? tokens.borderSubtle : 'transparent',
                      boxShadow: active && mode === 'dark' ? tokens.insetHighlight : 'none',
                      position: 'relative',
                      transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                      '&:hover': {
                        backgroundColor: tokens.bgRaised,
                        color: tokens.textPrimary,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 18,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: active ? tokens.accentText : tokens.textMuted,
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={16} strokeWidth={1.6} />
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
          p: 1.5,
          borderTop: `1px solid ${tokens.borderSubtle}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
        }}
      >
        <Box
          component="button"
          type="button"
          onClick={colorMode.toggleColorMode}
          sx={{
            appearance: 'none',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            height: 34,
            px: 1.25,
            borderRadius: '8px',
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
          <Box sx={{ width: 18, display: 'inline-flex', justifyContent: 'center', color: tokens.textMuted }}>
            {mode === 'dark' ? <Sun size={16} strokeWidth={1.6} /> : <Moon size={16} strokeWidth={1.6} />}
          </Box>
          <span>{mode === 'dark' ? 'Light theme' : 'Dark theme'}</span>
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
            borderRadius: '8px',
            color: tokens.textSecondary,
            textDecoration: 'none',
            fontSize: '0.84rem',
            transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
            '&:hover': { backgroundColor: tokens.bgRaised, color: tokens.textPrimary },
          }}
        >
          <Box sx={{ width: 18, display: 'inline-flex', justifyContent: 'center', color: tokens.textMuted }}>
            <GitHubMark size={16} />
          </Box>
          <span>GitHub repo</span>
        </Box>

        <Box
          sx={{
            mt: 1,
            pt: 1.25,
            px: 0.75,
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
              gap: 1.25,
              minWidth: 0,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Avatar
              alt={user?.username}
              src={user?.avatar}
              sx={{
                width: 30,
                height: 30,
                fontSize: '0.8rem',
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

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        {isShareRoute ? (
          <Outlet />
        ) : showWorkspaceShell ? (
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
                borderRight: `1px solid ${tokens.borderSubtle}`,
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
              <AppBar
                position="sticky"
                sx={{
                  display: { xs: 'block', md: 'none' },
                }}
              >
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
                      <BrandMark size={20} color={tokens.textPrimary} />
                    </Box>
                  </Box>
                  <IconButton
                    aria-label="Toggle color theme"
                    size="small"
                    onClick={colorMode.toggleColorMode}
                  >
                    {mode === 'dark' ? <Sun size={18} strokeWidth={1.6} /> : <Moon size={18} strokeWidth={1.6} />}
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
                  py: isIdeRoute ? 0 : { xs: 2.5, md: 4 },
                  display: 'flex',
                  flexDirection: 'column',
                  outline: 'none',
                }}
              >
                <Outlet />
              </Box>
            </Box>
          </Box>
        ) : (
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
                  minHeight: 60,
                  maxWidth: 1280,
                  width: '100%',
                  mx: 'auto',
                  px: { xs: 2, sm: 3 },
                  justifyContent: 'space-between',
                }}
              >
                <Box component={Link} to="/" sx={{ textDecoration: 'none', display: 'inline-flex', flexShrink: 0 }}>
                  <BrandMark size={22} showTag={!isMobile} color={tokens.textPrimary} />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 } }}>
                  {location.pathname !== '/templates' && (
                    <Button component={Link} to="/templates" variant="text" size="small">
                      Templates
                    </Button>
                  )}
                  <IconButton
                    aria-label="Toggle color theme"
                    size="small"
                    onClick={colorMode.toggleColorMode}
                  >
                    {mode === 'dark' ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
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

            <Box component="main" id="main-content" tabIndex={-1} sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', outline: 'none' }}>
              <Outlet />
            </Box>
          </Box>
        )}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}
