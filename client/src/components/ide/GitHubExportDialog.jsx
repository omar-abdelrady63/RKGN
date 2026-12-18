import { useEffect, useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  TextField,
  Stack,
  Switch,
  FormControlLabel,
  IconButton,
  CircularProgress,
  Alert,
  useTheme,
} from '@mui/material';
import { ExternalLink, CheckCircle2, KeyRound, UploadCloud, X } from 'lucide-react';
import {
  getGitHubStatus,
  saveGitHubToken,
  exportProjectToGitHub,
} from '../../services/api';
import { GitHubMark } from '../common/BrandIcons';
import { FONT_MONO } from '../../theme/tokens';

export default function GitHubExportDialog({ open, onClose, project, getCurrentFiles }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [statusLoading, setStatusLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [githubLogin, setGithubLogin] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [savingToken, setSavingToken] = useState(false);

  const [repoName, setRepoName] = useState('');
  const [description, setDescription] = useState('');
  const [privateRepo, setPrivateRepo] = useState(true);
  const [includeEdits, setIncludeEdits] = useState(true);

  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    setError('');
    try {
      const res = await getGitHubStatus();
      setConnected(Boolean(res.data?.connected));
      setGithubLogin(res.data?.login || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not check GitHub connection.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setResult(null);
      setError('');
      setRepoName(project?.projectSlug || 'rkgn-project');
      setDescription(project?.description || '');
      loadStatus();
    }
  }, [open, project, loadStatus]);

  const handleSaveToken = async (e) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setSavingToken(true);
    setError('');
    try {
      const res = await saveGitHubToken(tokenInput.trim());
      setConnected(Boolean(res.data?.connected));
      setGithubLogin(res.data?.login || '');
      setTokenInput('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not validate GitHub token.');
    } finally {
      setSavingToken(false);
    }
  };

  const handleExport = async (e) => {
    e.preventDefault();
    if (!project?._id || !repoName.trim()) return;
    setExporting(true);
    setError('');
    try {
      const payload = {
        projectId: project._id,
        repoName: repoName.trim(),
        description: description.trim() || undefined,
        private: privateRepo,
      };
      if (includeEdits && typeof getCurrentFiles === 'function') {
        const files = getCurrentFiles();
        if (files.length > 0) {
          payload.files = files;
        }
      }
      const res = await exportProjectToGitHub(payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'GitHub export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: t.bgSurface,
          border: `1px solid ${t.borderDefault}`,
          borderRadius: '12px',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${t.borderSubtle}`,
          py: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <GitHubMark size={18} />
          <Box>
            <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: t.textPrimary }}>
              Export to GitHub
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>
              Create a new repository and push generated files as the initial commit.
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" aria-label="Close GitHub export" onClick={onClose}>
          <X size={16} strokeWidth={1.7} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 2.5 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {statusLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={22} />
          </Box>
        ) : result ? (
          <Box
            sx={{
              p: 2.5,
              borderRadius: '10px',
              backgroundColor: t.positiveSubtle,
              border: `1px solid ${t.borderSubtle}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircle2 size={18} strokeWidth={1.9} color={t.positive} />
              <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: t.textPrimary }}>
                Pushed to {result.fullName}
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.75rem', color: t.textSecondary, mb: 2 }}>
              {result.files} files committed · {result.commitSha?.slice(0, 7)}
            </Typography>
            <Button
              component="a"
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="small"
              endIcon={<ExternalLink size={14} strokeWidth={1.75} />}
            >
              Open repository on GitHub
            </Button>
          </Box>
        ) : !connected ? (
          <Box
            component="form"
            onSubmit={handleSaveToken}
            sx={{
              p: 2.25,
              borderRadius: '10px',
              backgroundColor: t.bgCanvas,
              border: `1px solid ${t.borderSubtle}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
              <KeyRound size={15} strokeWidth={1.7} color={t.accentText} />
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: t.textPrimary }}>
                Connect a GitHub personal access token
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary, lineHeight: 1.55, mb: 2 }}>
              Create a classic token with the <code style={{ fontFamily: FONT_MONO }}>repo</code> scope (or fine-grained token with Contents &amp; Administration write access). Your token is encrypted with AES-256-GCM before storage and can be disconnected anytime in Settings.
            </Typography>
            <Stack spacing={1.5}>
              <TextField
                size="small"
                fullWidth
                type="password"
                placeholder="ghp_... or github_pat_..."
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                required
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={savingToken || tokenInput.trim().length < 20}
                  startIcon={savingToken ? <CircularProgress size={13} color="inherit" /> : null}
                >
                  Save &amp; connect GitHub
                </Button>
              </Box>
            </Stack>
          </Box>
        ) : (
          <Box component="form" id="github-export-form" onSubmit={handleExport}>
            <Box
              sx={{
                px: 1.75,
                py: 1,
                mb: 2.25,
                borderRadius: '8px',
                backgroundColor: t.bgCanvas,
                border: `1px solid ${t.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>
                Connected as{' '}
                <Box component="span" sx={{ fontFamily: FONT_MONO, color: t.textPrimary, fontWeight: 500 }}>
                  @{githubLogin}
                </Box>
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.positive }}>
                Ready to push
              </Typography>
            </Box>

            <Stack spacing={2}>
              <TextField
                size="small"
                fullWidth
                label="Repository name"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                helperText={`Will create github.com/${githubLogin}/${repoName || 'repo'}`}
                required
              />
              <TextField
                size="small"
                fullWidth
                label="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                inputProps={{ maxLength: 350 }}
              />
              <Stack spacing={0.5}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={privateRepo}
                      onChange={(e) => setPrivateRepo(e.target.checked)}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: '0.84rem', color: t.textPrimary }}>
                      Private repository
                    </Typography>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={includeEdits}
                      onChange={(e) => setIncludeEdits(e.target.checked)}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: '0.84rem', color: t.textPrimary }}>
                      Include local editor &amp; AI modifications
                    </Typography>
                  }
                />
              </Stack>
            </Stack>
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 1.75,
          borderTop: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <Button variant="outlined" size="small" onClick={onClose}>
          {result ? 'Done' : 'Cancel'}
        </Button>
        {connected && !result && (
          <Button
            type="submit"
            form="github-export-form"
            variant="contained"
            size="small"
            disabled={exporting || !repoName.trim()}
            startIcon={
              exporting ? (
                <CircularProgress size={13} color="inherit" />
              ) : (
                <UploadCloud size={14} strokeWidth={1.75} />
              )
            }
          >
            {exporting ? 'Pushing...' : 'Create repo & push'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
