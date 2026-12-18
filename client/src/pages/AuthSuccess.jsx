import { useEffect, useRef, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography, useTheme } from '@mui/material';
import AuthContext from '../context/AuthContext';
import { exchangeOAuthToken } from '../services/api';

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loadUser } = useContext(AuthContext);
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const completeSignIn = async () => {
      const hash = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : '';
      const oauthToken =
        new URLSearchParams(hash).get('token') || searchParams.get('token');

      if (!oauthToken) {
        navigate('/login', { replace: true });
        return;
      }

      // Drop the token from the address bar as soon as it has been read.
      window.history.replaceState(null, '', window.location.pathname);

      try {
        // The server sets the httpOnly session cookie; nothing is stored here.
        await exchangeOAuthToken(oauthToken);
        await loadUser();
        navigate('/dashboard', { replace: true });
      } catch {
        navigate('/login?error=oauth', { replace: true });
      }
    };

    completeSignIn();
  }, [searchParams, navigate, loadUser]);

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        minHeight: 'calc(100vh - 60px)',
      }}
    >
      <CircularProgress size={28} />
      <Typography sx={{ fontSize: '0.9375rem', color: t.textSecondary }}>
        Completing sign in...
      </Typography>
    </Box>
  );
}
