import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Box, TextField, Typography, Alert, Button, CircularProgress } from '@mui/material';
import CardWrapper from '../components/common/CardWrapper';
import SEO from '../components/SEO';
import CustomButton from '../components/common/CustomButton';
import useAuth from '../hooks/useAuth';

export default function VerifyEmail() {
    const location = useLocation();
    const navigate = useNavigate();
    const { verify, resendVerification } = useAuth();

    const initialEmail = location.state?.email || new URLSearchParams(location.search).get('email') || '';

    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('Please enter the 6-digit code sent to your email.');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);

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

    const [resendDisabled, setResendDisabled] = useState(false);
    const [countdown, setCountdown] = useState(0);

    useState(() => {
        const storedTimestamp = localStorage.getItem('resendCooldownTimestamp');
        if (storedTimestamp) {
            const remainingTime = Math.ceil((parseInt(storedTimestamp) - Date.now()) / 1000);
            if (remainingTime > 0) {
                setResendDisabled(true);
                setCountdown(remainingTime);
            } else {
                localStorage.removeItem('resendCooldownTimestamp');
            }
        }
    }, []);

    useState(() => {
        let timer;
        if (countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => {
                    const newValue = prev - 1;
                    if (newValue <= 0) {
                        setResendDisabled(false);
                        localStorage.removeItem('resendCooldownTimestamp');
                        return 0;
                    }
                    return newValue;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [countdown]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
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
        <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 'calc(100vh - 64px)',
            py: 4
        }}>
            <SEO title="Verify Email" description="Verify your email address." />
            <CardWrapper
                sx={{
                    maxWidth: 400,
                    width: '100%',
                    p: 2
                }}
            >
                <Typography variant="h4" align="center" gutterBottom fontWeight="700">
                    Verify Email
                </Typography>

                {message && <Alert severity="info" sx={{ mb: 2 }}>{message}</Alert>}
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        margin="normal"
                        required
                        disabled={!!initialEmail}
                    />

                    <TextField
                        fullWidth
                        label="Verification Code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        margin="normal"
                        required
                        inputProps={{ maxLength: 6, style: { letterSpacing: '5px', fontSize: '1.2em', textAlign: 'center' } }}
                        placeholder="123456"
                    />

                    <CustomButton
                        fullWidth
                        type="submit"
                        loading={loading}
                        sx={{ mt: 2, mb: 2 }}
                    >
                        Verify Account
                    </CustomButton>

                    <Button
                        fullWidth
                        variant="text"
                        onClick={handleResend}
                        disabled={resendLoading || resendDisabled || !email}
                        sx={{ mb: 2 }}
                    >
                        {resendLoading ? <CircularProgress size={24} /> : (resendDisabled ? `Resend available in ${formatTime(countdown)}` : 'Resend Code')}
                    </Button>

                    <Typography variant="body2" align="center">
                        <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
                            Back to Login
                        </Link>
                    </Typography>
                </Box>
            </CardWrapper>
        </Box>
    );
}
