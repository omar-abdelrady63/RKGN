import { useState, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
import { Save, Sun, Moon, Unlink, KeyRound, Sparkles, Cookie } from 'lucide-react';
import ColorModeContext from '../context/ColorModeContext';
import CookieConsentContext from '../context/CookieConsentContext';
import SEO from '../components/SEO';
import { GitHubMark } from '../components/common/BrandIcons';
import GitHubTokenGuide from '../components/common/GitHubTokenGuide';
import { LEGAL_LINKS } from '../data/legalDocuments';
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
  const { consent, hasDecision, openPreferences } = useContext(CookieConsentContext);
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

  const usagePercent =
    aiUsage && aiUsage.limit > 0 ? Math.min(100, Math.round((aiUsage.used / aiUsage.limit) * 100)) : 0;

  return (
    <Box sx={{ maxWidth: 740 }}>
      <SEO title="Settings" description="Configure editor, GitHub integration, and workspace preferences." />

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
        {/* GitHub Export */}
        <Box sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgSurface }}>
          <Box
            sx={{
              px: 3,
              py: 1.25,
              borderBottom: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <GitHubMark size={14} />
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', letterSpacing: '0.07em', color: t.textMuted }}>
                GITHUB EXPORT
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
                  <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color: t.textPrimary, mb: 0.35 }}>
                    Connected to @{ghStatus.login}
                  </Typography>
                  <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
                    Encrypted token stored for one-click repository creation and export from the IDE.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  disabled={ghBusy}
                  onClick={handleDisconnectGitHub}
                  startIcon={<Unlink size={14} strokeWidth={1.7} />}
                >
                  Disconnect
                </Button>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleConnectGitHub}>
                <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color: t.textPrimary, mb: 0.5 }}>
                  Personal access token
                </Typography>
                <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, lineHeight: 1.55, mb: 2 }}>
                  Connect a GitHub token to create repositories and push code updates straight from the IDE.
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <GitHubTokenGuide defaultOpen={!ghStatus.connected} />
                </Box>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                  <TextField
                    size="small"
                    fullWidth
                    type="password"
                    label="GitHub PAT"
                    placeholder="ghp_… or github_pat_…"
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

        {/* AI Daily Quota */}
        {aiUsage && (
          <Box sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgSurface }}>
            <Box
              sx={{
                px: 3,
                py: 1.25,
                borderBottom: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgCanvas,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Sparkles size={14} strokeWidth={1.7} color={t.accentText} />
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', letterSpacing: '0.07em', color: t.textMuted }}>
                  AI DAILY QUOTA
                </Typography>
              </Box>
              <Typography className="tabular-nums" sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textSecondary }}>
                {aiUsage.used} / {aiUsage.limit}
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <LinearProgress
                variant="determinate"
                value={usagePercent}
                sx={{
                  height: 4,
                  mb: 1.5,
                  backgroundColor: t.bgRaised,
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: usagePercent >= 90 ? t.danger : t.accent,
                  },
                }}
              />
              <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
                {aiUsage.remaining} requests remaining for single-file edits and whole-project iterations. Resets at{' '}
                <Box component="span" sx={{ fontFamily: FONT_MONO, color: t.textPrimary }}>
                  {new Date(aiUsage.resetsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
                </Box>
                .
              </Typography>
            </Box>
          </Box>
        )}

        {/* Editor & Appearance */}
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
              EDITOR &amp; APPEARANCE
            </Typography>
          </Box>

          <Box
            sx={{
              px: 3,
              py: 2.25,
              borderBottom: `1px solid ${t.borderSubtle}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, color: t.textPrimary }}>
                Editor auto-save
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary }}>
                Automatically persist local buffer edits inside the Monaco workspace.
              </Typography>
            </Box>
            <Switch
              checked={autoSave}
              onChange={(e) => setAutoSave(e.target.checked)}
              inputProps={{ 'aria-label': 'Enable editor auto-save' }}
            />
          </Box>

          <Box
            sx={{
              px: 3,
              py: 2.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, color: t.textPrimary }}>
                Color theme
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary }}>
                Currently using {mode === 'dark' ? 'Charcoal Continuum (dark)' : 'Mineral Ash (light)'}.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={toggleColorMode}
              startIcon={mode === 'dark' ? <Sun size={14} strokeWidth={1.7} /> : <Moon size={14} strokeWidth={1.7} />}
            >
              {mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
            </Button>
          </Box>
        </Box>

        {/* Privacy & Cookies */}
        <Box sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgSurface }}>
          <Box
            sx={{
              px: 3,
              py: 1.25,
              borderBottom: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Cookie size={14} strokeWidth={1.7} color={t.textMuted} />
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', letterSpacing: '0.07em', color: t.textMuted }}>
                PRIVACY &amp; COOKIES
              </Typography>
            </Box>
            <Typography
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.7rem',
                color: consent?.analytics ? t.positive : t.textMuted,
              }}
            >
              {!hasDecision ? 'Not set' : consent?.analytics ? 'Analytics enabled' : 'Essential only'}
            </Typography>
          </Box>

          <Box
            sx={{
              px: 3,
              py: 2.25,
              borderBottom: `1px solid ${t.borderSubtle}`,
              display: 'flex',
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, color: t.textPrimary }}>
                Cookie consent
              </Typography>
              <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary }}>
                Review strictly necessary cookies and toggle optional Google &amp; Vercel Analytics telemetry.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={openPreferences}
              startIcon={<Cookie size={14} strokeWidth={1.7} />}
              sx={{ flexShrink: 0 }}
            >
              Manage cookies
            </Button>
          </Box>

          <Box
            sx={{
              px: 3,
              py: 1.5,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2.5,
              fontFamily: FONT_MONO,
              fontSize: '0.72rem',
            }}
          >
            {LEGAL_LINKS.map((item) => (
              <Box
                key={item.key}
                component={Link}
                to={item.path}
                sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
              >
                {item.label}
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" startIcon={<Save size={15} strokeWidth={1.8} />} onClick={handleSave}>
            Save preferences
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}
