import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, Paper, Divider, Button, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import CustomButton from '../components/common/CustomButton';
import CardWrapper from '../components/common/CardWrapper';
import SEO from '../components/SEO';

export default function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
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
            if (err && err.toLowerCase().includes('verify')) {
                navigate('/verify-email', { state: { email: formData.email } });
            }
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

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                        {error.toLowerCase().includes('verify') && (
                            <Box sx={{ mt: 1 }}>
                                <Link to={`/verify-email?email=${encodeURIComponent(formData.email)}`} style={{ color: 'inherit', fontWeight: 600 }}>
                                    Go to Verification
                                </Link>
                            </Box>
                        )}
                    </Alert>
                )}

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
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        margin="normal"
                        required
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label="toggle password visibility"
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{ mb: 1 }}
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                        <Link to="/forgot-password" style={{ color: 'inherit', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none' }}>
                            Forgot Password?
                        </Link>
                    </Box>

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
