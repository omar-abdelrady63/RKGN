import { useState, useContext, useEffect } from 'react';
import {
  Box,
  Typography,
  Switch,
  Button,
  Alert,
  Stack,
  TextField,
  LinearProgress,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { Save, Sun, Moon, Unlink, KeyRound, Sparkles } from 'lucide-react';
import ColorModeContext from '../context/ColorModeContext';
import SEO from '../components/SEO';
import { GitHubMark } from '../components/common/BrandIcons';
import {
  getGitHubStatus,
  saveGitHubToken,
  disconnectGitHub,
  getAiUsage,
} from '../services/api';
import { FONT_MONO } from '../theme/tokens';

export default function Settings() {
  const [autoSave, setAutoSave] = useState(
    () => localStorage.getItem('editorAutoSave') === 'true'
  );
  const [saved, setSaved] = useState(false);

  const [ghStatus, setGhStatus] = useState({ loading: true, connected: false, login: null, connectedAt: null });
  const [ghToken, setGhToken] = useState('');
  const [ghBusy, setGhBusy] = useState(false);
  const [ghMessage, setGhMessage] = useState({ type: '', text: '' });

  const [aiUsage, setAiUsage] = useState(null);

  const { mode, toggleColorMode } = useContext(ColorModeContext);
  const theme = useTheme();
  const t = theme.palette.rkgn;

  useEffect(() => {
    let active = true;
    getGitHubStatus()
      .then((res) => {
        if (!active) return;
        setGhStatus({
          loading: false,
          connected: Boolean(res.data?.connected),
          login: res.data?.login || null,
          connectedAt: res.data?.connectedAt || null,
        });
      })
      .catch(() => {
        if (!active) return;
        setGhStatus((prev) => ({ ...prev, loading: false }));
      });

    getAiUsage()
      .then((res) => {
        if (!active) return;
        setAiUsage(res.data || null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleSave = () => {
    localStorage.setItem('editorAutoSave', String(autoSave));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleConnectGitHub = async (e) => {
    e.preventDefault();
    if (!ghToken.trim()) return;
    setGhBusy(true);
    setGhMessage({ type: '', text: '' });
    try {
      const res = await saveGitHubToken(ghToken.trim());
      setGhStatus({
        loading: false,
        connected: Boolean(res.data?.connected),
        login: res.data?.login || null,
        connectedAt: new Date().toISOString(),
      });
      setGhToken('');
      setGhMessage({ type: 'success', text: `Connected GitHub account @${res.data?.login}.` });
    } catch (err) {
      setGhMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not validate GitHub token.',
      });
    } finally {
      setGhBusy(false);
    }
  };

  const handleDisconnectGitHub = async () => {
    setGhBusy(true);
    setGhMessage({ type: '', text: '' });
    try {
      await disconnectGitHub();
      setGhStatus({ loading: false, connected: false, login: null, connectedAt: null });
      setGhMessage({ type: 'info', text: 'GitHub token removed from your account.' });
    } catch (err) {
      setGhMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not disconnect GitHub.',
      });
    } finally {
      setGhBusy(false);
    }
  };

  const usagePercent = aiUsage && aiUsage.limit > 0
    ? Math.min(100, Math.round((aiUsage.used / aiUsage.limit) * 100))
    : 0;

  return (
    <Box sx={{ maxWidth: 740 }}>
      <SEO title="Settings" description="Configure editor, GitHub integration, and workspace preferences." />

      <Box sx={{ mb: 3.5 }}>
        <Typography
          variant="h4"
          sx={{
            fontSize: { xs: '1.5rem', md: '1.75rem' },
            fontWeight: 500,
            letterSpacing: '-0.02em',
            color: t.textPrimary,
            mb: 0.5,
          }}
        >
          Settings
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Manage Monaco editor behavior, GitHub export credentials, AI quotas, and appearance.
        </Typography>
      </Box>

      {saved && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Preferences saved.
        </Alert>
      )}

      <Stack spacing={3}>
        <Box
          sx={{
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgSurface,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 1.75,
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <GitHubMark size={15} />
              <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
                GitHub export
              </Typography>
            </Box>
            {!ghStatus.loading && (
              <Typography
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.7rem',
                  color: ghStatus.connected ? t.positive : t.textMuted,
                }}
              >
                {ghStatus.connected ? `@${ghStatus.login}` : 'Not connected'}
              </Typography>
            )}
          </Box>

          <Box sx={{ p: 3 }}>
            {ghMessage.text && (
              <Alert severity={ghMessage.type || 'info'} sx={{ mb: 2 }}>
                {ghMessage.text}
              </Alert>
            )}

            {ghStatus.loading ? (
              <CircularProgress size={18} />
            ) : ghStatus.connected ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.35 }}>
                    Connected to @{ghStatus.login}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
                    Encrypted token stored for one-click repository creation and export from the IDE.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={ghBusy}
                  onClick={handleDisconnectGitHub}
                  startIcon={<Unlink size={14} strokeWidth={1.7} />}
                  sx={{
                    color: t.danger,
                    borderColor: t.borderDefault,
                    '&:hover': { borderColor: t.danger, backgroundColor: t.dangerSubtle },
                    flexShrink: 0,
                  }}
                >
                  Disconnect
                </Button>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleConnectGitHub}>
                <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
                  Personal access token
                </Typography>
                <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, lineHeight: 1.55, mb: 2 }}>
                  Add a GitHub token with the <code style={{ fontFamily: FONT_MONO }}>repo</code> scope to push generated projects straight into new repositories. Tokens are encrypted with AES-256-GCM at rest.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                  <TextField
                    size="small"
                    fullWidth
                    type="password"
                    placeholder="ghp_... or github_pat_..."
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="small"
                    disabled={ghBusy || ghToken.trim().length < 20}
                    startIcon={ghBusy ? <CircularProgress size={13} color="inherit" /> : <KeyRound size={14} strokeWidth={1.7} />}
                    sx={{ flexShrink: 0 }}
                  >
                    Connect
                  </Button>
                </Stack>
              </Box>
            )}
          </Box>
        </Box>

        {aiUsage && (
          <Box
            sx={{
              borderRadius: '12px',
              border: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgSurface,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                px: 3,
                py: 1.75,
                borderBottom: `1px solid ${t.borderSubtle}`,
                backgroundColor: t.bgCanvas,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Sparkles size={15} strokeWidth={1.7} color={t.accentText} />
                <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
                  AI daily quota
                </Typography>
              </Box>
              <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                {aiUsage.used} / {aiUsage.limit} requests today
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <LinearProgress
                variant="determinate"
                value={usagePercent}
                sx={{
                  height: 7,
                  borderRadius: '999px',
                  mb: 1.5,
                  backgroundColor: t.bgRaised,
                  '& .MuiLinearProgress-bar': {
                    borderRadius: '999px',
                    backgroundColor: usagePercent >= 90 ? t.danger : t.accent,
                  },
                }}
              />
              <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary }}>
                {aiUsage.remaining} requests remaining for single-file edits and whole-project iterations. Resets at{' '}
                <Box component="span" sx={{ fontFamily: FONT_MONO, color: t.textPrimary }}>
                  {new Date(aiUsage.resetsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
                </Box>
                .
              </Typography>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgSurface,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 1.75,
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
            }}
          >
            <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
              Editor preferences
            </Typography>
          </Box>

          <Box sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
                  Enable auto-save in project editor
                </Typography>
                <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, lineHeight: 1.55, maxWidth: '54ch' }}>
                  When enabled, edits inside Monaco write immediately to your local project state. When disabled, click Save or press Ctrl+S to commit file changes before exporting.
                </Typography>
              </Box>
              <Switch
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                inputProps={{ 'aria-label': 'Enable auto-save in project editor' }}
              />
            </Box>
          </Box>

          <Box
            sx={{
              px: 3,
              py: 2,
              borderTop: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Button
              variant="contained"
              size="small"
              startIcon={<Save size={14} strokeWidth={1.7} />}
              onClick={handleSave}
            >
              Save preferences
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgSurface,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 1.75,
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
            }}
          >
            <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
              Appearance
            </Typography>
          </Box>

          <Box
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.35 }}>
                Color theme
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
                Applies across the dashboard, project wizard, and Monaco code editor.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={toggleColorMode}
              startIcon={mode === 'dark' ? <Sun size={15} strokeWidth={1.6} /> : <Moon size={15} strokeWidth={1.6} />}
            >
              {mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
            </Button>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
