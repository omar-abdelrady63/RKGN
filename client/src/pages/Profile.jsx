import { useState, useContext } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Button,
  Alert,
  CircularProgress,
  Stack,
  useTheme,
} from '@mui/material';
import { Upload, ShieldCheck } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { uploadAvatar } from '../services/api';
import SEO from '../components/SEO';
import { FONT_MONO } from '../theme/tokens';

export default function Profile() {
  const { user, loadUser } = useContext(AuthContext);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be 5 MB or smaller.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      await uploadAvatar(formData);
      if (loadUser) await loadUser();
      setMessage({ type: 'success', text: 'Profile photo updated.' });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to upload image. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  const isSocialLogin = Boolean(user.googleId || user.githubId);
  const providerLabel = user.googleId ? 'Google OAuth' : user.githubId ? 'GitHub OAuth' : 'Email and password';

  return (
    <Box sx={{ maxWidth: 740 }}>
      <SEO title="Profile" description="Manage your RKGN account profile." />

      <Box sx={{ pb: 2.5, mb: 3, borderBottom: `1px solid ${t.borderDefault}` }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: { xs: '1.5rem', md: '1.75rem' },
            fontWeight: 600,
            letterSpacing: '-0.025em',
            color: t.textPrimary,
            mb: 0.5,
          }}
        >
          Profile
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Manage your developer identity and workspace avatar.
        </Typography>
      </Box>

      {message.text && (
        <Alert severity={message.type} sx={{ mb: 3 }}>
          {message.text}
        </Alert>
      )}

      <Box sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgSurface, mb: 3 }}>
        <Box
          sx={{
            p: 3,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Avatar
              src={user.avatar}
              alt={user.username}
              sx={{
                width: 64,
                height: 64,
                borderRadius: '4px',
                fontFamily: FONT_MONO,
                fontSize: '1.5rem',
                backgroundColor: t.bgRaised,
                color: t.textPrimary,
                border: `1px solid ${t.borderDefault}`,
              }}
            >
              {user.username?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: t.textPrimary }}>
                {user.username}
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.78rem', color: t.textSecondary, mt: 0.25 }}>
                {user.email}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: t.textMuted, mt: 0.5 }}>
                {isSocialLogin
                  ? `Avatar synced with ${user.googleId ? 'Google' : 'GitHub'}`
                  : 'PNG or JPG up to 5 MB'}
              </Typography>
            </Box>
          </Box>

          {!isSocialLogin && (
            <Button
              component="label"
              variant="outlined"
              size="small"
              startIcon={uploading ? <CircularProgress size={13} color="inherit" /> : <Upload size={14} strokeWidth={1.7} />}
              disabled={uploading}
            >
              {uploading ? 'Uploading…' : 'Upload photo'}
              <input type="file" hidden accept="image/*" onChange={handleFileChange} />
            </Button>
          )}
        </Box>
      </Box>

      <Box sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgSurface }}>
        <Box
          sx={{
            px: 3,
            py: 1.25,
            borderBottom: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgCanvas,
          }}
        >
          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', letterSpacing: '0.07em', color: t.textMuted }}>
            ACCOUNT SPECIFICATION
          </Typography>
        </Box>

        <Stack>
          {[
            { label: 'Username', value: user.username, mono: false },
            { label: 'Email address', value: user.email, mono: true },
            { label: 'Authentication method', value: providerLabel, mono: false, verified: true },
          ].map((row, idx) => (
            <Box
              key={row.label}
              sx={{
                px: 3,
                py: 2,
                borderBottom: idx < 2 ? `1px solid ${t.borderSubtle}` : 'none',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                gap: 0.75,
              }}
            >
              <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
                {row.label}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {row.verified && <ShieldCheck size={15} strokeWidth={1.7} color={t.positive} />}
                <Typography
                  sx={{
                    fontFamily: row.mono ? FONT_MONO : 'inherit',
                    fontSize: '0.86rem',
                    fontWeight: 500,
                    color: t.textPrimary,
                  }}
                >
                  {row.value}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
