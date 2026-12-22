import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  CircularProgress,
  useTheme,
} from '@mui/material';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const isDanger = tone === 'danger';

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
    >
      <DialogTitle
        id="confirm-dialog-title"
        sx={{
          fontSize: '1rem',
          fontWeight: 600,
          color: t.textPrimary,
          borderBottom: `1px solid ${t.borderSubtle}`,
          pb: 1.75,
        }}
      >
        {title}
      </DialogTitle>
      <DialogContent sx={{ pt: 2.25, pb: 2 }}>
        <Typography id="confirm-dialog-description" sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          {description}
        </Typography>
      </DialogContent>
      <DialogActions
        sx={{
          px: 3,
          py: 1.75,
          borderTop: `1px solid ${t.borderSubtle}`,
          gap: 1,
        }}
      >
        <Button variant="outlined" size="small" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button
          variant={isDanger ? 'outlined' : 'contained'}
          color={isDanger ? 'error' : 'primary'}
          size="small"
          onClick={onConfirm}
          disabled={busy}
          startIcon={busy ? <CircularProgress size={13} color="inherit" /> : null}
          sx={
            isDanger
              ? {
                  borderColor: t.danger,
                  color: t.danger,
                  backgroundColor: t.dangerSubtle,
                  '&:hover': { backgroundColor: t.danger, color: '#FFFFFF' },
                }
              : undefined
          }
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
