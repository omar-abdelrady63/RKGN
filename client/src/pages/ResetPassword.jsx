import { useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, InputAdornment, IconButton, Stack, useTheme } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import CustomButton from '../components/common/CustomButton';
import AuthShell from '../components/layout/AuthShell';
import SEO from '../components/SEO';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useContext(AuthContext);
  const { resetToken } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      const res = await resetPassword(resetToken, password);
      setMessage(res.data || 'Password updated. Redirecting to sign in.');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Set new password" description="Set a new password for your RKGN account." />
      <AuthShell
        title="Set a new password"
        subtitle="Choose a strong password to regain access to your workspace."
      >
        {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
        {message && <Alert severity="success" sx={{ mb: 2.5 }}>{message}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="New password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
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
              label="Confirm new password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <CustomButton fullWidth size="large" type="submit" loading={loading}>
              Update password
            </CustomButton>

            <Typography variant="body2" align="center" sx={{ color: t.textSecondary }}>
              <Box
                component={Link}
                to="/login"
                sx={{ color: t.textPrimary, fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Return to sign in
              </Box>
            </Typography>
          </Stack>
        </Box>
      </AuthShell>
    </>
  );
}
