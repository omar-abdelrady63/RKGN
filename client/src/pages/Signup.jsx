import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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

export default function Signup() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(formData.username, formData.email, formData.password);
      navigate('/verify-email', { state: { email: formData.email } });
    } catch (err) {
      setError(err || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Create account" description="Create a new RKGN account." />
      <AuthShell
        title="Create your account"
        subtitle="Start generating structured backend projects in your workspace."
      >
        {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Username"
              autoComplete="username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              autoFocus
            />
            <TextField
              fullWidth
              label="Email address"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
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
            <TextField
              fullWidth
              label="Confirm password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      aria-pressed={showConfirmPassword}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      size="small"
                    >
                      {showConfirmPassword ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <CustomButton fullWidth size="large" type="submit" loading={loading}>
              Create account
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

          <Typography
            variant="caption"
            align="center"
            display="block"
            sx={{ color: t.textMuted, lineHeight: 1.55, mb: 2 }}
          >
            By creating an account, you agree to our{' '}
            <Box
              component={Link}
              to="/terms-of-service"
              sx={{ color: t.textSecondary, textDecoration: 'underline', '&:hover': { color: t.textPrimary } }}
            >
              Terms of Service
            </Box>
            ,{' '}
            <Box
              component={Link}
              to="/terms-and-conditions"
              sx={{ color: t.textSecondary, textDecoration: 'underline', '&:hover': { color: t.textPrimary } }}
            >
              Terms &amp; Conditions
            </Box>
            , and{' '}
            <Box
              component={Link}
              to="/privacy-policy"
              sx={{ color: t.textSecondary, textDecoration: 'underline', '&:hover': { color: t.textPrimary } }}
            >
              Privacy Policy
            </Box>
            .
          </Typography>

          <Typography variant="body2" align="center" sx={{ color: t.textSecondary }}>
            Already have an account?{' '}
            <Box
              component={Link}
              to="/login"
              sx={{ color: t.textPrimary, fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              Sign in
            </Box>
          </Typography>
        </Box>
      </AuthShell>
    </>
  );
}
