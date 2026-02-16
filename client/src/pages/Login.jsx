import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, Paper, Divider, Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import CustomButton from '../components/common/CustomButton';
import CardWrapper from '../components/common/CardWrapper';
import SEO from '../components/SEO';

export default function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(formData.email, formData.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err || 'Failed to login');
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
            <SEO title="Login" description="Login to your RKGN account." />
            <CardWrapper
                sx={{
                    maxWidth: 400,
                    width: '100%',
                    p: 2,
                    maxWidth: 400,
                    width: '100%',
                    p: 2,
                }}
            >
                <Typography variant="h4" align="center" gutterBottom fontWeight="700">
                    Welcome Back
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    Sign in to continue to RKGN
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        margin="normal"
                        required
                        autoFocus
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        margin="normal"
                        required
                        sx={{ mb: 3 }}
                    />

                    <CustomButton
                        fullWidth
                        type="submit"
                        loading={loading}
                        sx={{ mb: 2 }}
                    >
                        Sign In
                    </CustomButton>

                    <Divider sx={{ my: 2 }}>OR</Divider>

                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<GoogleIcon />}
                        href={`/api/auth/google`}
                        sx={{ mb: 2 }}
                    >
                        Sign in with Google
                    </Button>

                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<GitHubIcon />}
                        href={`/api/auth/github`}
                        sx={{ mb: 2, borderColor: 'text.primary', color: 'text.primary' }}
                    >
                        Sign in with GitHub
                    </Button>

                    <Typography variant="body2" align="center">
                        Don't have an account?{' '}
                        <Link to="/signup" style={{ color: 'inherit', fontWeight: 600 }}>
                            Sign Up
                        </Link>
                    </Typography>
                </Box>
            </CardWrapper>
        </Box>
    );
}
