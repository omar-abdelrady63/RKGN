import { useState, useContext } from 'react';
import { Box, Typography, Paper, Grid, Avatar, Button, Alert, CircularProgress } from '@mui/material';
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';
import AuthContext from '../context/AuthContext';
import { uploadAvatar } from '../services/api';
import SEO from '../components/SEO';

export default function Profile() {
    const { user, loadUser } = useContext(AuthContext);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            setMessage({ type: 'error', text: 'File size too large (max 5MB)' });
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setMessage({ type: '', text: '' });

        try {
            await uploadAvatar(formData);
            await loadUser();
            setMessage({ type: 'success', text: 'Profile image updated successfully!' });
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to upload image' });
        } finally {
            setUploading(false);
        }
    };

    if (!user) return <CircularProgress />;

    const isSocialLogin = user.googleId || user.githubId;

    return (
        <Box maxWidth="md" sx={{ mx: 'auto', mt: 4 }}>
            <SEO title="Profile" description="Manage your profile settings." />
            <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
                <Typography variant="h4" gutterBottom>
                    Profile Settings
                </Typography>

                {message.text && (
                    <Alert severity={message.type} sx={{ mb: 3 }}>
                        {message.text}
                    </Alert>
                )}

                <Grid container spacing={4} alignItems="center">
                    <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Avatar
                            src={user.avatar}
                            alt={user.username}
                            sx={{ width: 150, height: 150, mb: 2, fontSize: '3rem' }}
                        >
                            {user.username?.charAt(0).toUpperCase()}
                        </Avatar>

                        {!isSocialLogin && (
                            <Button
                                component="label"
                                variant="contained"
                                startIcon={<CloudUploadIcon />}
                                disabled={uploading}
                            >
                                {uploading ? 'Uploading...' : 'Upload New Photo'}
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </Button>
                        )}
                        {isSocialLogin && (
                            <Typography variant="caption" color="text.secondary" align="center">
                                Profile picture synced with {user.googleId ? 'Google' : 'GitHub'}
                            </Typography>
                        )}
                    </Grid>

                    <Grid size={{ xs: 12, md: 8 }}>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" color="text.secondary">
                                Username
                            </Typography>
                            <Typography variant="h6">
                                {user.username}
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" color="text.secondary">
                                Email
                            </Typography>
                            <Typography variant="h6">
                                {user.email}
                            </Typography>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" color="text.secondary">
                                Account Type
                            </Typography>
                            <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                                {isSocialLogin ? (user.googleId ? 'Google Account' : 'GitHub Account') : 'Standard Account'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    );
}
