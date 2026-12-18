import { useEffect, useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Stack,
  IconButton,
  CircularProgress,
  Alert,
  MenuItem,
  TextField,
  useTheme,
} from '@mui/material';
import { Share2, Copy, Check, Trash2, Link2, ExternalLink, X } from 'lucide-react';
import {
  getProjectShares,
  createProjectShare,
  revokeProjectShare,
} from '../../services/api';
import { FONT_MONO } from '../../theme/tokens';

const EXPIRY_OPTIONS = [
  { label: '1 hour', hours: 1 },
  { label: '24 hours', hours: 24 },
  { label: '7 days', hours: 168 },
  { label: '30 days', hours: 720 },
];

export default function ShareDialog({ open, onClose, projectId }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState(null);
  const [expiresInHours, setExpiresInHours] = useState(24);
  const [newShareUrl, setNewShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const loadShares = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getProjectShares(projectId);
      setShares(res.data?.shares || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load active share links.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (open) {
      setNewShareUrl('');
      setCopied(false);
      loadShares();
    }
  }, [open, loadShares]);

  const handleCreate = async () => {
    setCreating(true);
    setError('');
    try {
      const res = await createProjectShare(projectId, { expiresInHours });
      const token = res.data?.token;
      const clientOrigin = window.location.origin;
      setNewShareUrl(token ? `${clientOrigin}/share/${token}` : res.data?.url || '');
      setCopied(false);
      await loadShares();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create share link.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async () => {
    if (!newShareUrl) return;
    try {
      await navigator.clipboard.writeText(newShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not access clipboard. Copy the URL manually.');
    }
  };

  const handleRevoke = async (shareId) => {
    setRevokingId(shareId);
    setError('');
    try {
      await revokeProjectShare(shareId);
      setShares((prev) => prev.filter((item) => item.id !== shareId));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not revoke share link.');
    } finally {
      setRevokingId(null);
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
          <Share2 size={18} strokeWidth={1.7} color={t.accentText} />
          <Box>
            <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: t.textPrimary }}>
              Share read-only preview
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>
              Anyone with an active link can browse generated files without signing in.
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" aria-label="Close share dialog" onClick={onClose}>
          <X size={16} strokeWidth={1.7} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 2.5 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: '10px',
            backgroundColor: t.bgCanvas,
            border: `1px solid ${t.borderSubtle}`,
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
            <TextField
              select
              size="small"
              label="Expires after"
              value={expiresInHours}
              onChange={(e) => setExpiresInHours(Number(e.target.value))}
              sx={{ minWidth: 160 }}
            >
              {EXPIRY_OPTIONS.map((opt) => (
                <MenuItem key={opt.hours} value={opt.hours}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              size="small"
              disabled={creating}
              onClick={handleCreate}
              startIcon={creating ? <CircularProgress size={13} color="inherit" /> : <Link2 size={14} strokeWidth={1.75} />}
              sx={{ height: 40 }}
            >
              Create share link
            </Button>
          </Stack>

          {newShareUrl && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: '8px',
                backgroundColor: t.accentSubtle,
                border: `1px solid ${t.accentBorder}`,
              }}
            >
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: t.textPrimary, mb: 0.75 }}>
                Copy this link now — for security, the full token is only shown once.
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  size="small"
                  fullWidth
                  value={newShareUrl}
                  InputProps={{
                    readOnly: true,
                    sx: { fontFamily: FONT_MONO, fontSize: '0.75rem', backgroundColor: t.bgSurface },
                  }}
                />
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleCopy}
                  startIcon={copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.7} />}
                  sx={{ flexShrink: 0, height: 38 }}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <IconButton
                  component="a"
                  href={newShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  aria-label="Open share link"
                >
                  <ExternalLink size={15} strokeWidth={1.7} />
                </IconButton>
              </Stack>
            </Box>
          )}
        </Box>

        <Typography sx={{ fontSize: '0.78rem', fontWeight: 500, color: t.textMuted, mb: 1.25 }}>
          Active links ({shares.length})
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={20} />
          </Box>
        ) : shares.length === 0 ? (
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, py: 1 }}>
            No active share links for this project.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {shares.map((share) => (
              <Box
                key={share.id}
                sx={{
                  px: 2,
                  py: 1.25,
                  borderRadius: '8px',
                  border: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgCanvas,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                    Expires {new Date(share.expiresAt).toLocaleString()}
                  </Typography>
                  <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted, mt: 0.25 }}>
                    Created {new Date(share.createdAt).toLocaleDateString()}
                    {share.lastAccessedAt
                      ? ` · Last viewed ${new Date(share.lastAccessedAt).toLocaleString()}`
                      : ' · Not viewed yet'}
                  </Typography>
                </Box>

                <Button
                  size="small"
                  variant="outlined"
                  disabled={revokingId === share.id}
                  onClick={() => handleRevoke(share.id)}
                  startIcon={
                    revokingId === share.id ? (
                      <CircularProgress size={12} color="inherit" />
                    ) : (
                      <Trash2 size={13} strokeWidth={1.7} />
                    )
                  }
                  sx={{
                    color: t.danger,
                    borderColor: t.borderDefault,
                    '&:hover': { borderColor: t.danger, backgroundColor: t.dangerSubtle },
                    flexShrink: 0,
                  }}
                >
                  Revoke
                </Button>
              </Box>
            ))}
          </Stack>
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
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
