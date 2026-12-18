import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Box, TextField, Typography, Alert, Button, CircularProgress, Stack, useTheme } from '@mui/material';
import SEO from '../components/SEO';
import CustomButton from '../components/common/CustomButton';
import AuthShell from '../components/layout/AuthShell';
import useAuth from '../hooks/useAuth';
import { FONT_MONO } from '../theme/tokens';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verify, resendVerification } = useAuth();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const initialEmail = location.state?.email || new URLSearchParams(location.search).get('email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('Enter the 6-digit verification code sent to your inbox.');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const storedTimestamp = localStorage.getItem('resendCooldownTimestamp');
    if (storedTimestamp) {
      const remainingTime = Math.ceil((parseInt(storedTimestamp, 10) - Date.now()) / 1000);
      if (remainingTime > 0) {
        setResendDisabled(true);
        setCountdown(remainingTime);
      } else {
        localStorage.removeItem('resendCooldownTimestamp');
      }
    }
  }, []);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        const nextVal = prev - 1;
        if (nextVal <= 0) {
          setResendDisabled(false);
          localStorage.removeItem('resendCooldownTimestamp');
          return 0;
        }
        return nextVal;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verify(email, code);
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setResendLoading(true);
    try {
      await resendVerification(email);
      setMessage('A new verification code has been sent to your email.');
      const cooldownSeconds = 600;
      setResendDisabled(true);
      setCountdown(cooldownSeconds);
      localStorage.setItem('resendCooldownTimestamp', (Date.now() + cooldownSeconds * 1000).toString());
    } catch (err) {
      setError(err || 'Failed to resend code');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <>
      <SEO title="Verify email" description="Verify your email address to activate your RKGN account." />
      <AuthShell
        title="Verify your email"
        subtitle="Confirm ownership of your email address to unlock your workspace."
      >
        {message && <Alert severity="info" sx={{ mb: 2.5 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Email address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!!initialEmail}
            />

            <TextField
              fullWidth
              label="Verification code"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              inputProps={{
                maxLength: 6,
                inputMode: 'numeric',
                style: {
                  fontFamily: FONT_MONO,
                  letterSpacing: '0.35em',
                  fontSize: '1.125rem',
                  textAlign: 'center',
                },
              }}
              placeholder="000000"
            />

            <CustomButton fullWidth size="large" type="submit" loading={loading}>
              Verify account
            </CustomButton>

            <Button
              fullWidth
              variant="outlined"
              onClick={handleResend}
              disabled={resendLoading || resendDisabled || !email}
            >
              {resendLoading ? (
                <CircularProgress size={18} color="inherit" />
              ) : resendDisabled ? (
                `Resend available in ${formatTime(countdown)}`
              ) : (
                'Resend verification code'
              )}
            </Button>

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
