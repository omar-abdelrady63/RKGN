import { FONT_SANS, FONT_MONO, EASE_STANDARD, RADIUS, getTokens } from './tokens';

export const getDesignTokens = (mode = 'dark') => {
  const t = getTokens(mode);
  const isDark = mode === 'dark';

  return {
    palette: {
      mode,
      primary: {
        main: t.accent,
        light: t.accentHover,
        dark: isDark ? '#D4AC2B' : '#6B4800',
        contrastText: isDark ? '#111214' : '#FAF9F5',
      },
      secondary: {
        main: t.textSecondary,
        contrastText: t.bgBase,
      },
      success: { main: t.positive },
      warning: { main: t.warning },
      error: { main: t.danger },
      info: { main: t.info },
      background: {
        default: t.bgBase,
        paper: t.bgSurface,
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: t.textMuted,
      },
      divider: t.borderSubtle,
      action: {
        hover: isDark ? 'rgba(237, 234, 226, 0.05)' : 'rgba(21, 22, 24, 0.045)',
        selected: t.accentSubtle,
      },
      rkgn: t,
    },
    shape: {
      borderRadius: RADIUS.sm,
    },
    typography: {
      fontFamily: FONT_SANS,
      h1: { fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.05 },
      h2: { fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.1 },
      h3: { fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.16 },
      h4: { fontWeight: 600, letterSpacing: '-0.015em', lineHeight: 1.22 },
      h5: { fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.3 },
      h6: { fontWeight: 600, letterSpacing: '-0.008em', lineHeight: 1.35 },
      subtitle1: { fontWeight: 500, lineHeight: 1.45 },
      subtitle2: { fontWeight: 500, fontSize: '0.875rem', lineHeight: 1.45 },
      body1: { fontSize: '0.9375rem', lineHeight: 1.55 },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', lineHeight: 1.4, letterSpacing: '0.01em' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.005em' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: t.bgBase,
            color: t.textPrimary,
            fontFamily: FONT_SANS,
          },
          code: { fontFamily: FONT_MONO },
        },
      },
      MuiButtonBase: {
        styleOverrides: {
          root: {
            '&:focus-visible': {
              outline: `2px solid ${t.accent}`,
              outlineOffset: '2px',
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: t.bgSurface,
            backgroundImage: 'none',
            border: `1px solid ${t.borderDefault}`,
            borderRadius: RADIUS.md,
            boxShadow: t.shadowOverlay,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            padding: '8px 16px',
            fontSize: '0.84rem',
            lineHeight: 1.35,
            minHeight: 38,
            whiteSpace: 'nowrap',
            transition: `background-color 140ms ${EASE_STANDARD}, border-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
            '&:active': { transform: 'translateY(1px)' },
          },
          sizeSmall: {
            minHeight: 32,
            padding: '5px 12px',
            fontSize: '0.8rem',
          },
          sizeLarge: {
            minHeight: 44,
            padding: '10px 22px',
            fontSize: '0.9rem',
          },
          containedPrimary: {
            backgroundColor: t.btnPrimaryBg,
            color: t.btnPrimaryText,
            border: `1px solid ${t.btnPrimaryBg}`,
            '&:hover': {
              backgroundColor: t.btnPrimaryHover,
              borderColor: t.btnPrimaryHover,
            },
            '&.Mui-disabled': {
              backgroundColor: t.bgRaised,
              color: t.textMuted,
              borderColor: t.borderSubtle,
            },
          },
          outlined: {
            borderColor: t.borderDefault,
            color: t.textPrimary,
            backgroundColor: 'transparent',
            '&:hover': {
              borderColor: t.borderStrong,
              backgroundColor: t.bgRaised,
            },
          },
          outlinedError: {
            borderColor: isDark ? 'rgba(224, 82, 99, 0.42)' : 'rgba(180, 35, 52, 0.36)',
            color: t.danger,
            '&:hover': {
              borderColor: t.danger,
              backgroundColor: t.dangerSubtle,
            },
          },
          text: {
            color: t.textSecondary,
            '&:hover': {
              color: t.textPrimary,
              backgroundColor: t.bgRaised,
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            color: t.textSecondary,
            transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
            '&:hover': {
              backgroundColor: t.bgRaised,
              color: t.textPrimary,
            },
          },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            backgroundColor: t.bgSurface,
            backgroundImage: 'none',
            border: `1px solid ${t.borderSubtle}`,
            boxShadow: 'none',
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderSubtle}`,
            borderRadius: RADIUS.sm,
            color: t.textPrimary,
          },
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundColor: t.bgCanvas,
            borderBottom: `1px solid ${t.borderDefault}`,
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            borderRadius: 0,
            color: t.textPrimary,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: t.bgCanvas,
            borderRadius: 0,
            borderRight: `1px solid ${t.borderDefault}`,
            borderTop: 'none',
            borderBottom: 'none',
            borderLeft: 'none',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderDefault}`,
            borderRadius: RADIUS.sm,
            boxShadow: t.shadowOverlay,
            marginTop: 4,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: '0.84rem',
            minHeight: 36,
            borderRadius: RADIUS.xs,
            margin: '2px 4px',
            '&:hover': { backgroundColor: t.bgRaised },
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: RADIUS.sm,
              backgroundColor: t.bgSurface,
              fontSize: '0.9rem',
              transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
              '& fieldset': { borderColor: t.borderDefault },
              '&:hover fieldset': { borderColor: t.borderStrong },
              '&.Mui-focused fieldset': {
                borderColor: t.accent,
                borderWidth: 1,
              },
            },
            '& .MuiInputLabel-root': {
              color: t.textSecondary,
              fontSize: '0.875rem',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: t.accentText,
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          outlined: {
            borderRadius: RADIUS.sm,
            backgroundColor: t.bgSurface,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS.xs,
            fontSize: '0.72rem',
            fontFamily: FONT_MONO,
            fontWeight: 500,
            height: 24,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            border: `1px solid ${t.borderDefault}`,
            fontSize: '0.84rem',
            backgroundImage: 'none',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: { borderColor: t.borderSubtle },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? '#2A2E35' : '#151618',
            color: '#EDEAE2',
            fontSize: '0.72rem',
            fontFamily: FONT_MONO,
            borderRadius: RADIUS.xs,
            border: `1px solid ${isDark ? 'rgba(237, 234, 226, 0.16)' : 'rgba(21, 22, 24, 0.12)'}`,
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: isDark ? '#111214' : '#FAF9F5',
              '& + .MuiSwitch-track': {
                backgroundColor: t.accent,
                opacity: 1,
              },
            },
          },
          track: {
            backgroundColor: t.borderStrong,
            opacity: 1,
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: t.textMuted,
            '&.Mui-checked': {
              color: t.accent,
            },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            backgroundColor: t.bgRaised,
            height: 3,
          },
          bar: {
            borderRadius: 0,
            backgroundColor: t.accent,
          },
        },
      },
    },
  };
};
