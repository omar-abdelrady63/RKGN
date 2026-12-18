import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Stack,
  Checkbox,
  Collapse,
  IconButton,
  useTheme,
} from '@mui/material';
import { Sparkles, ChevronDown, ChevronRight, X, Check } from 'lucide-react';
import { FONT_MONO } from '../../theme/tokens';

const actionStyles = (action, t) => {
  if (action === 'create') {
    return { label: 'CREATE', color: t.positive, bg: t.positiveSubtle };
  }
  if (action === 'delete') {
    return { label: 'DELETE', color: t.danger, bg: t.dangerSubtle };
  }
  return { label: 'UPDATE', color: t.accentText, bg: t.accentSubtle };
};

export default function ProjectAiReviewDialog({ open, onClose, plan, onApply }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [selectedPaths, setSelectedPaths] = useState(
    () => new Set((plan?.changes || []).map((c) => c.path))
  );
  const [expandedPath, setExpandedPath] = useState(
    () => plan?.changes?.[0]?.path || null
  );

  if (!plan) return null;

  const changes = plan.changes || [];
  const selectedCount = selectedPaths.size;

  const togglePath = (filePath) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(filePath)) next.delete(filePath);
      else next.add(filePath);
      return next;
    });
  };

  const handleApply = () => {
    const chosen = changes.filter((c) => selectedPaths.has(c.path));
    onApply(chosen);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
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
          <Sparkles size={18} strokeWidth={1.7} color={t.accentText} />
          <Box>
            <Typography sx={{ fontSize: '1rem', fontWeight: 500, color: t.textPrimary }}>
              Review project-wide AI changes
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>
              {plan.summary}
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" aria-label="Close AI review" onClick={onClose}>
          <X size={16} strokeWidth={1.7} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 2.5 }}>
        <Stack spacing={1.25}>
          {changes.map((change) => {
            const badge = actionStyles(change.action, t);
            const checked = selectedPaths.has(change.path);
            const expanded = expandedPath === change.path;

            return (
              <Box
                key={change.path}
                sx={{
                  borderRadius: '10px',
                  border: `1px solid ${checked ? t.borderDefault : t.borderSubtle}`,
                  backgroundColor: t.bgCanvas,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    px: 1.5,
                    py: 1.1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.25,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <Checkbox
                      size="small"
                      checked={checked}
                      onChange={() => togglePath(change.path)}
                      sx={{ p: 0.5 }}
                    />
                    <Box
                      component="span"
                      sx={{
                        px: 0.85,
                        py: 0.2,
                        borderRadius: '4px',
                        backgroundColor: badge.bg,
                        color: badge.color,
                        fontFamily: FONT_MONO,
                        fontSize: '0.67rem',
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    >
                      {badge.label}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.79rem',
                          color: t.textPrimary,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {change.path}
                      </Typography>
                      {change.reason && (
                        <Typography sx={{ fontSize: '0.75rem', color: t.textSecondary }}>
                          {change.reason}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {change.action !== 'delete' && (
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => setExpandedPath(expanded ? null : change.path)}
                      startIcon={
                        expanded ? <ChevronDown size={13} strokeWidth={1.7} /> : <ChevronRight size={13} strokeWidth={1.7} />
                      }
                      sx={{ fontSize: '0.75rem', color: t.textSecondary, flexShrink: 0 }}
                    >
                      {expanded ? 'Hide code' : 'Preview'}
                    </Button>
                  )}
                </Box>

                {change.action !== 'delete' && (
                  <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <Box
                      component="pre"
                      sx={{
                        m: 0,
                        p: 2,
                        maxHeight: 280,
                        overflow: 'auto',
                        borderTop: `1px solid ${t.borderSubtle}`,
                        backgroundColor: t.bgBase,
                        fontFamily: FONT_MONO,
                        fontSize: '0.74rem',
                        lineHeight: 1.55,
                        color: t.textPrimary,
                      }}
                    >
                      {change.content}
                    </Box>
                  </Collapse>
                )}
              </Box>
            );
          })}
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 1.75,
          borderTop: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
          justifyContent: 'space-between',
        }}
      >
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.75rem', color: t.textMuted }}>
          {selectedCount} of {changes.length} file changes selected
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" onClick={onClose}>
            Discard
          </Button>
          <Button
            variant="contained"
            size="small"
            disabled={selectedCount === 0}
            startIcon={<Check size={14} strokeWidth={2} />}
            onClick={handleApply}
          >
            Apply {selectedCount} {selectedCount === 1 ? 'change' : 'changes'}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
