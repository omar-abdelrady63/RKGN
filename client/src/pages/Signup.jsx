import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, Divider, Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import CustomButton from '../components/common/CustomButton';
import CardWrapper from '../components/common/CardWrapper';
import SEO from '../components/SEO';

export default function Signup() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await register(formData.username, formData.email, formData.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err || 'Failed to register');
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
            <SEO title="Sign Up" description="Create a new RKGN account." />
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
                    Create Account
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    Join RKGN and start building
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        margin="normal"
                        required
                        autoFocus
                    />
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Confirm Password"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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
                        Sign Up
                    </CustomButton>

                    <Divider sx={{ my: 2 }}>OR</Divider>

                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<GoogleIcon />}
                        href={`/api/auth/google`}
                        sx={{ mb: 2 }}
                    >
                        Sign up with Google
                    </Button>

                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<GitHubIcon />}
                        href={`/api/auth/github`}
                        sx={{ mb: 2, borderColor: 'text.primary', color: 'text.primary' }}
                    >
                        Sign up with GitHub
                    </Button>

                    <Typography variant="body2" align="center">
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
                            Sign In
                        </Link>
                    </Typography>
                </Box>
            </CardWrapper>
        </Box>
    );
}
