import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, Stack, useTheme } from '@mui/material';
import CustomButton from '../components/common/CustomButton';
import AuthShell from '../components/layout/AuthShell';
import SEO from '../components/SEO';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { forgotPassword } = useContext(AuthContext);
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage(res.data || 'Reset link sent. Check your inbox.');
    } catch (err) {
      setError(err || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Forgot password" description="Reset your RKGN password." />
      <AuthShell
        title="Reset your password"
        subtitle="Enter the email address linked to your account to receive a reset link."
      >
        {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
        {message && <Alert severity="success" sx={{ mb: 2.5 }}>{message}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Email address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />

            <CustomButton fullWidth size="large" type="submit" loading={loading}>
              Send reset link
            </CustomButton>

            <Typography variant="body2" align="center" sx={{ color: t.textSecondary }}>
              Remember your password?{' '}
              <Box
                component={Link}
                to="/login"
                sx={{ color: t.textPrimary, fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Sign in
              </Box>
            </Typography>
          </Stack>
        </Box>
      </AuthShell>
    </>
  );
}
