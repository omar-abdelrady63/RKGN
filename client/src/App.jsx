import { lazy, Suspense, useState, useMemo, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { AuthProvider } from './context/AuthContext';
import ColorModeContext from './context/ColorModeContext';
import { getDesignTokens } from './theme/theme';
import { FONT_MONO } from './theme/tokens';
import MainLayout from './components/layout/MainLayout';
import PrivateRoute from './components/PrivateRoute';
import AnalyticsTracker from './components/AnalyticsTracker';
import CookieConsentProvider from './components/common/CookieConsentProvider';

import LandingPage from './pages/LandingPage';
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CreateProject = lazy(() => import('./pages/CreateProject'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const AuthSuccess = lazy(() => import('./pages/AuthSuccess'));
const Profile = lazy(() => import('./pages/Profile'));
const EditProject = lazy(() => import('./pages/EditProject'));
const ProjectViewer = lazy(() => import('./pages/ProjectViewer'));
const SharedProject = lazy(() => import('./pages/SharedProject'));
const Templates = lazy(() => import('./pages/Templates'));
const Settings = lazy(() => import('./pages/Settings'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const LegalPage = lazy(() => import('./pages/LegalPage'));

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'grid',
        placeItems: 'center',
        minHeight: '60vh',
        color: 'var(--rkgn-text-secondary)',
        fontFamily: FONT_MONO,
        fontSize: '0.8125rem',
        letterSpacing: '0.02em',
      }}
    >
      Loading…
    </div>
  );
}

function App() {
  const [mode, setMode] = useState(() =>
    localStorage.getItem('themeMode') === 'light' ? 'light' : 'dark'
  );

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  useEffect(() => {
    const resolvedTheme = mode === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = resolvedTheme;
    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) schemeMeta.content = resolvedTheme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = resolvedTheme === 'light' ? '#F2F0E9' : '#111214';
  }, [mode]);

  const colorMode = useMemo(
    () => ({
      mode,
      toggleColorMode: () => {
        setMode((prev) => {
          const next = prev === 'light' ? 'dark' : 'light';
          localStorage.setItem('themeMode', next);
          return next;
        });
      },
    }),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <CookieConsentProvider>
            <AnalyticsTracker />
            <AuthProvider>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />

                  <Route element={<MainLayout />}>
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/share/:token" element={<SharedProject />} />
                    <Route path="/terms-of-service" element={<LegalPage docKey="terms-of-service" />} />
                    <Route path="/terms-and-conditions" element={<LegalPage docKey="terms-and-conditions" />} />
                    <Route path="/privacy-policy" element={<LegalPage docKey="privacy-policy" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route path="/auth/success" element={<AuthSuccess />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:resetToken" element={<ResetPassword />} />

                    <Route element={<PrivateRoute />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/create" element={<CreateProject />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/project/:id" element={<ProjectViewer />} />
                      <Route path="/project/:id/edit" element={<EditProject />} />
                      <Route path="/settings" element={<Settings />} />
                    </Route>
                  </Route>
                </Routes>
              </Suspense>
            </AuthProvider>
          </CookieConsentProvider>
        </Router>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
