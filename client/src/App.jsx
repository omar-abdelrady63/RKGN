import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import PrivateRoute from './components/PrivateRoute';
import AnalyticsTracker from './components/AnalyticsTracker';

// Route-level code splitting keeps the initial bundle small; Monaco and the
// heavier pages only download when the visitor opens them.
const LandingPage = lazy(() => import('./pages/LandingPage'));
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
        fontSize: '0.9375rem',
      }}
    >
      Loading…
    </div>
  );
}

function App() {
  return (
    <Router>
      <AnalyticsTracker />
      <AuthProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<MainLayout />}>
              <Route path="/templates" element={<Templates />} />
              <Route path="/share/:token" element={<SharedProject />} />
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
      <Analytics />
    </Router>
  );
}

export default App;
