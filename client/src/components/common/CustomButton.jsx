import { Button, CircularProgress } from '@mui/material';

export default function CustomButton({ children, loading, disabled, ...props }) {
  return (
    <Button
      variant="contained"
      size="medium"
      disabled={loading || disabled}
      {...props}
      sx={{
        fontWeight: 500,
        ...props.sx,
      }}
    >
      {loading ? <CircularProgress size={18} color="inherit" /> : children}
    </Button>
  );
}
