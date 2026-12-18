import { useState, useContext } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import {
  Box,
  TextField,
  Typography,
  Alert,
  Divider,
  Button,
  InputAdornment,
  IconButton,
  Stack,
  useTheme,
} from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import CustomButton from '../components/common/CustomButton';
import AuthShell from '../components/layout/AuthShell';
import { GoogleMark, GitHubMark } from '../components/common/BrandIcons';
import SEO from '../components/SEO';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const oauthError =
    searchParams.get('error') === 'oauth'
      ? 'OAuth sign-in failed or was canceled. Try again or sign in with email and password.'
      : '';
  const displayError = error || oauthError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Failed to sign in');
      if (err && err.toLowerCase().includes('verify')) {
        navigate('/verify-email', { state: { email: formData.email } });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Sign in" description="Sign in to your RKGN workspace." />
      <AuthShell
        title="Sign in to RKGN"
        subtitle="Access your saved backend projects and in-browser editor."
      >
        {displayError && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {displayError}
            {displayError.toLowerCase().includes('verify') && (
              <Box sx={{ mt: 1 }}>
                <Link
                  to={`/verify-email?email=${encodeURIComponent(formData.email)}`}
                  style={{ color: 'inherit', fontWeight: 500 }}
                >
                  Verify your email address
                </Link>
              </Box>
            )}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Email address"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              autoFocus
            />

            <Box>
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Typography
                  component={Link}
                  to="/forgot-password"
                  sx={{
                    fontSize: '0.8125rem',
                    color: t.textSecondary,
                    textDecoration: 'none',
                    '&:hover': { color: t.textPrimary },
                  }}
                >
                  Forgot password?
                </Typography>
              </Box>
            </Box>

            <CustomButton fullWidth size="large" type="submit" loading={loading}>
              Sign in
            </CustomButton>
          </Stack>

          <Divider sx={{ my: 3, fontSize: '0.75rem', color: t.textMuted }}>or continue with</Divider>

          <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<GoogleMark />}
              href="/api/auth/google"
            >
              Google
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<GitHubMark size={16} />}
              href="/api/auth/github"
            >
              GitHub
            </Button>
          </Stack>

          <Typography variant="body2" align="center" sx={{ color: t.textSecondary }}>
            No account yet?{' '}
            <Box
              component={Link}
              to="/signup"
              sx={{ color: t.textPrimary, fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              Create an account
            </Box>
          </Typography>
        </Box>
      </AuthShell>
    </>
  );
}
