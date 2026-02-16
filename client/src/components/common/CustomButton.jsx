import { Button, CircularProgress } from '@mui/material';

export default function CustomButton({ children, loading, ...props }) {
    return (
        <Button
            variant="contained"
            size="large"
            disabled={loading}
            {...props}
            sx={{
                py: 1.5,
                fontWeight: 600,
                ...props.sx
            }}
        >
            {loading ? <CircularProgress size={24} color="inherit" /> : children}
        </Button>
    );
}
