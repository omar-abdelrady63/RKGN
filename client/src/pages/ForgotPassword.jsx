import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, Button } from '@mui/material';
import CustomButton from '../components/common/CustomButton';
import CardWrapper from '../components/common/CardWrapper';
import SEO from '../components/SEO';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { forgotPassword } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const res = await forgotPassword(email);
            setMessage(res.data || 'Email sent successfully');
        } catch (err) {
            setError(err || 'Failed to send reset email');
        } finally {
            setLoading(false);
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
            <SEO title="Forgot Password" description="Reset your password." />
            <CardWrapper
                sx={{
                    maxWidth: 400,
                    width: '100%',
                    p: 2,
                }}
            >
                <Typography variant="h4" align="center" gutterBottom fontWeight="700">
                    Forgot Password
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    Enter your email to reset your password
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        margin="normal"
                        required
                        autoFocus
                    />

                    <CustomButton
                        fullWidth
                        type="submit"
                        loading={loading}
                        sx={{ mb: 2, mt: 2 }}
                    >
                        Send Reset Link
                    </CustomButton>

                    <Typography variant="body2" align="center">
                        Remember your password?{' '}
                        <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
                            Sign In
                        </Link>
                    </Typography>
                </Box>
            </CardWrapper>
        </Box>
    );
}
