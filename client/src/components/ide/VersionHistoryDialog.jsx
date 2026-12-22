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
  IconButton,
  CircularProgress,
  Alert,
  Collapse,
  useTheme,
} from '@mui/material';
import { History, RotateCcw, Plus, X, ChevronDown, ChevronRight, GitCompare } from 'lucide-react';
import {
  getProjectVersions,
  createProjectVersion,
  restoreProjectVersion,
} from '../../services/api';
import { getStackMeta, getDatabaseMeta } from '../../data/stacks';
import { FONT_MONO } from '../../theme/tokens';

const computeConfigDiff = (current, snapshot) => {
  if (!current || !snapshot) return [];
  const diffs = [];

  if (current.projectName !== snapshot.projectName) {
    diffs.push(`Name: "${snapshot.projectName || ''}" -> "${current.projectName || ''}"`);
  }
  if (current.framework !== snapshot.framework || current.language !== snapshot.language) {
    const snapStack = getStackMeta(snapshot.framework || snapshot.language).frameworkLabel;
    const curStack = getStackMeta(current.framework || current.language).frameworkLabel;
    diffs.push(`Stack: ${snapStack} -> ${curStack}`);
  }
  if (current.database?.type !== snapshot.database?.type) {
    const snapDb = getDatabaseMeta(snapshot.database?.type).label;
    const curDb = getDatabaseMeta(current.database?.type).label;
    diffs.push(`Database: ${snapDb} -> ${curDb}`);
  }
  if (Boolean(current.includeAuth) !== Boolean(snapshot.includeAuth)) {
    diffs.push(`Auth: ${snapshot.includeAuth ? 'JWT' : 'Off'} -> ${current.includeAuth ? 'JWT' : 'Off'}`);
  }
  if ((current.description || '') !== (snapshot.description || '')) {
    diffs.push('Description modified');
  }

  const curModels = new Map((current.models || []).map((m) => [m.name, m]));
  const snapModels = new Map((snapshot.models || []).map((m) => [m.name, m]));

  for (const [name, model] of snapModels.entries()) {
    if (!curModels.has(name)) {
      diffs.push(`Model "${name}" exists in snapshot (removed in current)`);
    } else {
      const cur = curModels.get(name);
      const snapSig = JSON.stringify({ crud: Boolean(model.crud), fields: model.fields || [] });
      const curSig = JSON.stringify({ crud: Boolean(cur.crud), fields: cur.fields || [] });
      if (snapSig !== curSig) {
        diffs.push(`Model "${name}" fields or CRUD changed`);
      }
    }
  }

  for (const name of curModels.keys()) {
    if (!snapModels.has(name)) {
      diffs.push(`Model "${name}" added since snapshot`);
    }
  }

  return diffs;
};

export default function VersionHistoryDialog({ open, onClose, projectId, onRestored }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [error, setError] = useState('');
  const [currentConfig, setCurrentConfig] = useState(null);
  const [versions, setVersions] = useState([]);
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const loadVersions = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getProjectVersions(projectId);
      setCurrentConfig(res.data?.current || null);
      setVersions(res.data?.versions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load version history.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (open) {
      loadVersions();
    }
  }, [open, loadVersions]);

  const handleSaveSnapshot = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await createProjectVersion(projectId, {
        label: label.trim() || undefined,
        note: note.trim() || undefined,
      });
      setCurrentConfig(res.data?.current || null);
      setVersions(res.data?.versions || []);
      setLabel('');
      setNote('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = async (versionId) => {
    setRestoringId(versionId);
    setError('');
    try {
      await restoreProjectVersion(projectId, versionId);
      await loadVersions();
      if (onRestored) {
        await onRestored();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not restore version.');
    } finally {
      setRestoringId(null);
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
          <History size={18} strokeWidth={1.7} color={t.accentText} />
          <Box>
            <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: t.textPrimary }}>
              Version history
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>
              Save blueprint snapshots, compare changes, and restore anytime.
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" aria-label="Close history" onClick={onClose}>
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
          component="form"
          onSubmit={handleSaveSnapshot}
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: '4px',
            backgroundColor: t.bgCanvas,
            border: `1px solid ${t.borderSubtle}`,
          }}
        >
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, color: t.textPrimary, mb: 1.25 }}>
            Save current blueprint as snapshot
          </Typography>
          <Stack spacing={1.25}>
            <TextField
              size="small"
              fullWidth
              placeholder="Snapshot label (e.g. Before adding billing model)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              inputProps={{ maxLength: 80 }}
            />
            <TextField
              size="small"
              fullWidth
              placeholder="Optional note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              inputProps={{ maxLength: 500 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                size="small"
                variant="contained"
                disabled={saving}
                startIcon={saving ? <CircularProgress size={13} color="inherit" /> : <Plus size={14} strokeWidth={1.8} />}
              >
                Save snapshot
              </Button>
            </Box>
          </Stack>
        </Box>

        <Typography sx={{ fontSize: '0.78rem', fontWeight: 500, color: t.textMuted, mb: 1.25 }}>
          Snapshots ({versions.length})
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={22} />
          </Box>
        ) : versions.length === 0 ? (
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, py: 2 }}>
            No snapshots saved yet. Creating, editing, or saving manually records snapshots here.
          </Typography>
        ) : (
          <Stack spacing={1.25}>
            {versions.map((ver) => {
              const isExpanded = expandedId === ver._id;
              const diffs = computeConfigDiff(currentConfig, ver.config);
              const stackMeta = getStackMeta(ver.config?.framework || ver.config?.language);
              const dbMeta = getDatabaseMeta(ver.config?.database?.type);
              const modelCount = ver.config?.models?.length || 0;

              return (
                <Box
                  key={ver._id}
                  sx={{
                    borderRadius: '4px',
                    border: `1px solid ${t.borderSubtle}`,
                    backgroundColor: t.bgCanvas,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: t.textPrimary }}>
                        {ver.label || 'Snapshot'}
                      </Typography>
                      {ver.note && (
                        <Typography sx={{ fontSize: '0.78rem', color: t.textSecondary, mt: 0.25 }}>
                          {ver.note}
                        </Typography>
                      )}
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted, mt: 0.6 }}>
                        {new Date(ver.createdAt).toLocaleString()} · {stackMeta.frameworkLabel} · {dbMeta.label} · {modelCount}{' '}
                        {modelCount === 1 ? 'model' : 'models'}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => setExpandedId(isExpanded ? null : ver._id)}
                        startIcon={
                          isExpanded ? <ChevronDown size={13} strokeWidth={1.7} /> : <ChevronRight size={13} strokeWidth={1.7} />
                        }
                        sx={{ fontSize: '0.75rem', color: t.textSecondary }}
                      >
                        Compare
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={Boolean(restoringId)}
                        onClick={() => handleRestore(ver._id)}
                        startIcon={
                          restoringId === ver._id ? (
                            <CircularProgress size={12} color="inherit" />
                          ) : (
                            <RotateCcw size={13} strokeWidth={1.7} />
                          )
                        }
                        sx={{ fontSize: '0.75rem' }}
                      >
                        Restore
                      </Button>
                    </Stack>
                  </Box>

                  <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                    <Box
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderTop: `1px solid ${t.borderSubtle}`,
                        backgroundColor: t.bgSurface,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
                        <GitCompare size={13} strokeWidth={1.7} color={t.accentText} />
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: t.textPrimary }}>
                          Differences vs current project
                        </Typography>
                      </Box>
                      {diffs.length === 0 ? (
                        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.74rem', color: t.positive }}>
                          Identical to current project blueprint.
                        </Typography>
                      ) : (
                        <Stack spacing={0.45}>
                          {diffs.map((line) => (
                            <Typography
                              key={line}
                              sx={{ fontFamily: FONT_MONO, fontSize: '0.73rem', color: t.textSecondary }}
                            >
                              • {line}
                            </Typography>
                          ))}
                        </Stack>
                      )}
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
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
