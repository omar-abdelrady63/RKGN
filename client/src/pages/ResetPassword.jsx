import { useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { Box, TextField, Typography, Alert, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import CustomButton from '../components/common/CustomButton';
import CardWrapper from '../components/common/CardWrapper';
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        try {
            const res = await resetPassword(resetToken, password);
            setMessage(res.data || 'Password updated successfully');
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
        <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 'calc(100vh - 64px)',
            py: 4
        }}>
            <SEO title="Reset Password" description="Set a new password." />
            <CardWrapper
                sx={{
                    maxWidth: 400,
                    width: '100%',
                    p: 2,
                }}
            >
                <Typography variant="h4" align="center" gutterBottom fontWeight="700">
                    Reset Password
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    Enter your new password
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

                <Box component="form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="New Password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                    />
                    <TextField
                        fullWidth
                        label="Confirm New Password"
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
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
                        Reset Password
                    </CustomButton>

                    <Typography variant="body2" align="center">
                        <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
                            Back into Login
                        </Link>
                    </Typography>
                </Box>
            </CardWrapper>
        </Box>
    );
}
