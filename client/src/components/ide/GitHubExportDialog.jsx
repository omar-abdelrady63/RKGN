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
import { ExternalLink, CheckCircle2, KeyRound, UploadCloud, RefreshCw, X } from 'lucide-react';
import {
  getGitHubStatus,
  saveGitHubToken,
  exportProjectToGitHub,
  syncProjectToGitHub,
} from '../../services/api';
import { GitHubMark } from '../common/BrandIcons';
import GitHubTokenGuide from '../common/GitHubTokenGuide';
import { FONT_MONO, EASE_STANDARD } from '../../theme/tokens';

export default function GitHubExportDialog({
  open,
  onClose,
  project,
  getCurrentFiles,
  onProjectUpdated,
}) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [statusLoading, setStatusLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [githubLogin, setGithubLogin] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [savingToken, setSavingToken] = useState(false);

  const [mode, setMode] = useState('create');
  const [repoName, setRepoName] = useState('');
  const [description, setDescription] = useState('');
  const [commitMessage, setCommitMessage] = useState('Update generated code from RKGN');
  const [privateRepo, setPrivateRepo] = useState(true);
  const [includeEdits, setIncludeEdits] = useState(true);

  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [conflictRepo, setConflictRepo] = useState('');

  const linkedRepo = project?.githubRepo?.fullName ? project.githubRepo : null;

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
      setConflictRepo('');
      setMode(project?.githubRepo?.fullName ? 'sync' : 'create');
      setRepoName(project?.projectSlug || 'rkgn-project');
      setDescription(project?.description || '');
      setCommitMessage('Update generated code from RKGN');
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

  const resolveFilesPayload = () => {
    if (includeEdits && typeof getCurrentFiles === 'function') {
      const files = getCurrentFiles();
      if (files.length > 0) return files;
    }
    return undefined;
  };

  const handleCreateExport = async (e) => {
    e.preventDefault();
    if (!project?._id || !repoName.trim()) return;
    setBusy(true);
    setError('');
    setConflictRepo('');
    try {
      const payload = {
        projectId: project._id,
        repoName: repoName.trim(),
        description: description.trim() || undefined,
        private: privateRepo,
      };
      const files = resolveFilesPayload();
      if (files) payload.files = files;

      const res = await exportProjectToGitHub(payload);
      setResult({ ...res.data, action: 'create' });
      if (res.data?.githubRepo && typeof onProjectUpdated === 'function') {
        onProjectUpdated(res.data.githubRepo);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setConflictRepo(repoName.trim());
      }
      setError(err.response?.data?.message || 'GitHub export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncUpdate = async (e) => {
    e.preventDefault();
    if (!project?._id || (!linkedRepo && !repoName.trim())) return;
    setBusy(true);
    setError('');
    setConflictRepo('');
    try {
      const payload = {
        projectId: project._id,
        commitMessage: commitMessage.trim() || 'Update generated code from RKGN',
      };
      if (linkedRepo) {
        payload.branch = linkedRepo.branch || 'main';
      } else {
        payload.repoName = repoName.trim();
      }
      const files = resolveFilesPayload();
      if (files) payload.files = files;

      const res = await syncProjectToGitHub(payload);
      setResult({ ...res.data, action: 'sync' });
      if (res.data?.githubRepo && typeof onProjectUpdated === 'function') {
        onProjectUpdated(res.data.githubRepo);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not push updates to GitHub.');
    } finally {
      setBusy(false);
    }
  };

  const formId = mode === 'sync' ? 'github-sync-form' : 'github-export-form';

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
          borderRadius: '6px',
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
            <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: t.textPrimary }}>
              {linkedRepo ? 'GitHub sync & export' : 'Export to GitHub'}
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>
              {linkedRepo
                ? `Push updates to ${linkedRepo.fullName} or create a new repository.`
                : 'Create a new repository or push updates to an existing one.'}
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" aria-label="Close GitHub export" onClick={onClose}>
          <X size={16} strokeWidth={1.7} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 2.5 }}>
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              conflictRepo && mode === 'create' ? (
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    setRepoName(conflictRepo);
                    setMode('sync');
                    setError('');
                    setConflictRepo('');
                  }}
                >
                  Push update instead
                </Button>
              ) : undefined
            }
          >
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
              borderRadius: '4px',
              backgroundColor: t.positiveSubtle,
              border: `1px solid ${t.borderSubtle}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircle2 size={18} strokeWidth={1.9} color={t.positive} />
              <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: t.textPrimary }}>
                {result.action === 'sync' ? 'Updated' : 'Pushed to'} {result.fullName}
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.74rem', color: t.textSecondary, mb: 2 }}>
              {result.files} files · {result.branch || 'main'} · {result.commitSha?.slice(0, 7)}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button
                component="a"
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="small"
                endIcon={<ExternalLink size={14} strokeWidth={1.75} />}
              >
                Open repository
              </Button>
              {result.commitSha && (
                <Button
                  component="a"
                  href={`${result.url}/commit/${result.commitSha}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  size="small"
                  endIcon={<ExternalLink size={13} strokeWidth={1.75} />}
                >
                  View commit
                </Button>
              )}
            </Stack>
          </Box>
        ) : !connected ? (
          <Stack spacing={2}>
            <GitHubTokenGuide defaultOpen />

            <Box
              component="form"
              onSubmit={handleSaveToken}
              sx={{
                p: 2.25,
                borderRadius: '4px',
                backgroundColor: t.bgCanvas,
                border: `1px solid ${t.borderSubtle}`,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
                <KeyRound size={15} strokeWidth={1.7} color={t.accentText} />
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: t.textPrimary }}>
                  Paste your personal access token
                </Typography>
              </Box>
              <Stack spacing={1.5}>
                <TextField
                  size="small"
                  fullWidth
                  type="password"
                  label="GitHub PAT"
                  placeholder="ghp_… or github_pat_…"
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
          </Stack>
        ) : (
          <Box>
            <Box
              sx={{
                px: 1.75,
                py: 1,
                mb: 2,
                borderRadius: '4px',
                backgroundColor: t.bgCanvas,
                border: `1px solid ${t.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>
                Connected as{' '}
                <Box component="span" sx={{ fontFamily: FONT_MONO, color: t.textPrimary, fontWeight: 600 }}>
                  @{githubLogin}
                </Box>
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.positive }}>
                Ready to push
              </Typography>
            </Box>

            <Box
              role="tablist"
              aria-label="GitHub export mode"
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgBase,
                mb: 2.25,
              }}
            >
              {[
                { id: 'sync', label: 'Push update' },
                { id: 'create', label: 'Create new repo' },
              ].map((item) => {
                const active = mode === item.id;
                return (
                  <Box
                    key={item.id}
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setError('');
                      setConflictRepo('');
                      setMode(item.id);
                    }}
                    sx={{
                      appearance: 'none',
                      py: 1.05,
                      border: 'none',
                      borderBottom: active ? `2px solid ${t.accent}` : '2px solid transparent',
                      backgroundColor: active ? t.bgSurface : 'transparent',
                      color: active ? t.textPrimary : t.textSecondary,
                      fontFamily: FONT_MONO,
                      fontSize: '0.72rem',
                      fontWeight: active ? 600 : 400,
                      cursor: 'pointer',
                      transition: `color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                    }}
                  >
                    {item.label}
                  </Box>
                );
              })}
            </Box>

            {mode === 'sync' ? (
              <Box component="form" id="github-sync-form" onSubmit={handleSyncUpdate}>
                {linkedRepo && (
                  <Box
                    sx={{
                      p: 2,
                      mb: 2.25,
                      border: `1px solid ${t.borderDefault}`,
                      backgroundColor: t.bgCanvas,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: t.textPrimary,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {linkedRepo.fullName}
                      </Typography>
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted, mt: 0.35 }}>
                        branch: {linkedRepo.branch || 'main'}
                        {linkedRepo.lastCommitSha ? ` · last: ${linkedRepo.lastCommitSha.slice(0, 7)}` : ''}
                      </Typography>
                    </Box>
                    <Button
                      component="a"
                      href={linkedRepo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      variant="outlined"
                      endIcon={<ExternalLink size={12} strokeWidth={1.8} />}
                      sx={{ flexShrink: 0 }}
                    >
                      Open
                    </Button>
                  </Box>
                )}

                <Stack spacing={1.75}>
                  {!linkedRepo && (
                    <TextField
                      size="small"
                      fullWidth
                      label="Existing repository"
                      placeholder="my-repo or owner/my-repo"
                      value={repoName}
                      onChange={(e) => setRepoName(e.target.value)}
                      helperText={`Will push to github.com/${repoName.includes('/') ? repoName : `${githubLogin}/${repoName || 'repo'}`}`}
                      required
                    />
                  )}
                  <TextField
                    size="small"
                    fullWidth
                    label="Commit message"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    inputProps={{ maxLength: 200 }}
                    required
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
              </Box>
            ) : (
              <Box component="form" id="github-export-form" onSubmit={handleCreateExport}>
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
            form={formId}
            variant="contained"
            size="small"
            disabled={busy || (mode === 'create' ? !repoName.trim() : !commitMessage.trim() || (!linkedRepo && !repoName.trim()))}
            startIcon={
              busy ? (
                <CircularProgress size={13} color="inherit" />
              ) : mode === 'sync' ? (
                <RefreshCw size={14} strokeWidth={1.8} />
              ) : (
                <UploadCloud size={14} strokeWidth={1.75} />
              )
            }
          >
            {busy
              ? 'Pushing…'
              : mode === 'sync'
              ? 'Push update'
              : 'Create repo & push'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
