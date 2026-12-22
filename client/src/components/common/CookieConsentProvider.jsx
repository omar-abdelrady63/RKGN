import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Switch,
  Typography,
  useTheme,
} from '@mui/material';
import CookieConsentContext from '../../context/CookieConsentContext';
import {
  readCookieConsent,
  writeCookieConsent,
  clearAnalyticsCookies,
} from '../../utils/cookieConsent';
import { FONT_MONO, RADIUS } from '../../theme/tokens';

export default function CookieConsentProvider({ children }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [consent, setConsent] = useState(() => readCookieConsent());
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(() => Boolean(consent?.analytics));

  const acceptAll = useCallback(() => {
    const record = writeCookieConsent(true);
    setConsent(record);
    setDraftAnalytics(true);
    setPreferencesOpen(false);
  }, []);

  const rejectOptional = useCallback(() => {
    const record = writeCookieConsent(false);
    clearAnalyticsCookies();
    setConsent(record);
    setDraftAnalytics(false);
    setPreferencesOpen(false);
  }, []);

  const savePreferences = useCallback((analyticsEnabled) => {
    const allowed = Boolean(analyticsEnabled);
    const record = writeCookieConsent(allowed);
    if (!allowed) {
      clearAnalyticsCookies();
    }
    setConsent(record);
    setDraftAnalytics(allowed);
    setPreferencesOpen(false);
  }, []);

  const openPreferences = useCallback(() => {
    setDraftAnalytics(Boolean(consent?.analytics));
    setPreferencesOpen(true);
  }, [consent]);

  const contextValue = useMemo(
    () => ({
      consent,
      hasDecision: consent !== null,
      analyticsAllowed: Boolean(consent?.analytics),
      acceptAll,
      rejectOptional,
      savePreferences,
      openPreferences,
    }),
    [consent, acceptAll, rejectOptional, savePreferences, openPreferences]
  );

  const linkSx = {
    color: t.textPrimary,
    textDecoration: 'underline',
    textDecorationColor: t.borderStrong,
    textUnderlineOffset: '0.2em',
    '&:hover': { color: t.accentText, textDecorationColor: t.accentText },
  };

  return (
    <CookieConsentContext.Provider value={contextValue}>
      {children}

      {!consent && !preferencesOpen && (
        <Box
          role="region"
          aria-label="Cookie consent"
          sx={{
            position: 'fixed',
            left: { xs: 12, sm: 20 },
            right: { xs: 12, sm: 20 },
            bottom: { xs: 12, sm: 20 },
            zIndex: 1300,
            maxWidth: 780,
            mx: 'auto',
            p: { xs: 2, sm: 2.25 },
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderStrong}`,
            borderLeft: `2px solid ${t.accent}`,
            borderRadius: `${RADIUS.sm}px`,
            boxShadow: t.shadowOverlay,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  letterSpacing: '0.08em',
                  color: t.textMuted,
                  mb: 0.6,
                }}
              >
                COOKIE PREFERENCES
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.5, color: t.textSecondary }}>
                RKGN uses strictly necessary cookies (
                <Box component="code" sx={{ fontFamily: FONT_MONO, fontSize: '0.78rem', color: t.textPrimary }}>
                  rkgn_session
                </Box>
                ) for sign-in and optional analytics cookies (Google Analytics and Vercel Analytics) to understand page usage. See our{' '}
                <Box component={Link} to="/privacy-policy" sx={linkSx}>
                  Privacy Policy
                </Box>
                ,{' '}
                <Box component={Link} to="/terms-of-service" sx={linkSx}>
                  Terms of Service
                </Box>
                , and{' '}
                <Box component={Link} to="/terms-and-conditions" sx={linkSx}>
                  Terms &amp; Conditions
                </Box>
                .
              </Typography>
            </Box>

            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              spacing={1}
              sx={{ flexShrink: 0, alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <Button variant="text" size="small" onClick={openPreferences}>
                Preferences
              </Button>
              <Button variant="outlined" size="small" onClick={rejectOptional}>
                Essential only
              </Button>
              <Button variant="contained" size="small" onClick={acceptAll}>
                Accept all
              </Button>
            </Stack>
          </Box>
        </Box>
      )}

      <Dialog
        open={preferencesOpen}
        onClose={() => setPreferencesOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="cookie-preferences-title"
      >
        <DialogTitle
          id="cookie-preferences-title"
          sx={{
            fontSize: '1rem',
            fontWeight: 600,
            color: t.textPrimary,
            borderBottom: `1px solid ${t.borderSubtle}`,
            pb: 1.75,
          }}
        >
          Cookie preferences
        </DialogTitle>

        <DialogContent sx={{ pt: 2.5, pb: 2 }}>
          <Typography sx={{ fontSize: '0.84rem', lineHeight: 1.55, color: t.textSecondary, mb: 2 }}>
            Choose which optional storage categories RKGN may enable in this browser. Strictly necessary cookies stay active so sign-in and security work properly.
          </Typography>

          <Stack spacing={1.5} sx={{ mb: 2 }}>
            <Box
              sx={{
                p: 2,
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgBase,
                borderRadius: `${RADIUS.sm}px`,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 0.75 }}>
                <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: t.textPrimary }}>
                  Strictly necessary
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    color: t.positive,
                    flexShrink: 0,
                  }}
                >
                  ALWAYS ACTIVE
                </Typography>
              </Box>
              <Typography sx={{ fontSize: '0.82rem', lineHeight: 1.5, color: t.textSecondary }}>
                Authentication cookie (
                <Box component="code" sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                  rkgn_session
                </Box>
                ), your consent choice (
                <Box component="code" sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                  rkgn_cookie_consent
                </Box>
                ), and explicit workspace preferences (
                <Box component="code" sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                  themeMode
                </Box>
                ,{' '}
                <Box component="code" sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem', color: t.textPrimary }}>
                  editorAutoSave
                </Box>
                ).
              </Typography>
            </Box>

            <Box
              sx={{
                p: 2,
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgBase,
                borderRadius: `${RADIUS.sm}px`,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 0.75 }}>
                <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: t.textPrimary }}>
                  Analytics
                </Typography>
                <Switch
                  checked={draftAnalytics}
                  onChange={(e) => setDraftAnalytics(e.target.checked)}
                  inputProps={{ 'aria-label': 'Enable analytics cookies' }}
                />
              </Box>
              <Typography sx={{ fontSize: '0.82rem', lineHeight: 1.5, color: t.textSecondary }}>
                Enables Google Analytics 4 and Vercel Analytics page-view telemetry to help improve RKGN. Disabled by default until you accept.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem' }}>
            <Box
              component={Link}
              to="/privacy-policy"
              onClick={() => setPreferencesOpen(false)}
              sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
            >
              Privacy Policy
            </Box>
            <Box
              component={Link}
              to="/terms-of-service"
              onClick={() => setPreferencesOpen(false)}
              sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
            >
              Terms of Service
            </Box>
            <Box
              component={Link}
              to="/terms-and-conditions"
              onClick={() => setPreferencesOpen(false)}
              sx={{ color: t.textSecondary, textDecoration: 'none', '&:hover': { color: t.textPrimary } }}
            >
              Terms &amp; Conditions
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 1.75,
            borderTop: `1px solid ${t.borderSubtle}`,
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Button variant="text" size="small" onClick={() => setPreferencesOpen(false)}>
            Cancel
          </Button>
          <Button variant="outlined" size="small" onClick={rejectOptional}>
            Essential only
          </Button>
          <Button variant="contained" size="small" onClick={() => savePreferences(draftAnalytics)}>
            Save preferences
          </Button>
        </DialogActions>
      </Dialog>
    </CookieConsentContext.Provider>
  );
}
