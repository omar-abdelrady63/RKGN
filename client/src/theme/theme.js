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
        dark: isDark ? '#2563EB' : '#1E40AF',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: t.textSecondary,
        contrastText: t.bgBase,
      },
      success: {
        main: t.positive,
      },
      warning: {
        main: t.warning,
      },
      error: {
        main: t.danger,
      },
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
        hover: isDark ? 'rgba(238, 241, 246, 0.05)' : 'rgba(15, 20, 27, 0.04)',
        selected: t.accentSubtle,
      },
      rkgn: t,
    },
    shape: {
      borderRadius: RADIUS.sm,
    },
    typography: {
      fontFamily: FONT_SANS,
      h1: {
        fontWeight: 500,
        letterSpacing: '-0.03em',
        lineHeight: 1.06,
      },
      h2: {
        fontWeight: 500,
        letterSpacing: '-0.025em',
        lineHeight: 1.12,
      },
      h3: {
        fontWeight: 500,
        letterSpacing: '-0.02em',
        lineHeight: 1.18,
      },
      h4: {
        fontWeight: 500,
        letterSpacing: '-0.015em',
        lineHeight: 1.24,
      },
      h5: {
        fontWeight: 500,
        letterSpacing: '-0.01em',
        lineHeight: 1.32,
      },
      h6: {
        fontWeight: 500,
        letterSpacing: '-0.005em',
        lineHeight: 1.4,
      },
      subtitle1: {
        fontWeight: 500,
        lineHeight: 1.45,
      },
      subtitle2: {
        fontWeight: 500,
        fontSize: '0.875rem',
        lineHeight: 1.45,
      },
      body1: {
        fontSize: '0.9375rem',
        lineHeight: 1.55,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
      },
      caption: {
        fontSize: '0.75rem',
        lineHeight: 1.4,
        letterSpacing: '0.01em',
      },
      button: {
        textTransform: 'none',
        fontWeight: 500,
        letterSpacing: 0,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: t.bgBase,
            color: t.textPrimary,
            fontFamily: FONT_SANS,
          },
          code: {
            fontFamily: FONT_MONO,
          },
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
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            padding: '8px 16px',
            fontSize: '0.875rem',
            lineHeight: 1.4,
            minHeight: 38,
            whiteSpace: 'nowrap',
            transition: `background-color 150ms ${EASE_STANDARD}, border-color 150ms ${EASE_STANDARD}, color 150ms ${EASE_STANDARD}, transform 120ms ${EASE_STANDARD}`,
            '&:active': {
              transform: 'scale(0.98)',
            },
          },
          sizeSmall: {
            minHeight: 32,
            padding: '5px 12px',
            fontSize: '0.8125rem',
          },
          sizeLarge: {
            minHeight: 44,
            padding: '10px 20px',
            fontSize: '0.9375rem',
          },
          containedPrimary: {
            backgroundColor: t.btnPrimaryBg,
            color: t.btnPrimaryText,
            border: `1px solid ${t.btnPrimaryBg}`,
            boxShadow: isDark ? t.insetHighlight : 'none',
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
            borderColor: isDark ? 'rgba(248, 113, 113, 0.35)' : 'rgba(220, 38, 38, 0.3)',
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
            transition: `background-color 150ms ${EASE_STANDARD}, color 150ms ${EASE_STANDARD}`,
            '&:hover': {
              backgroundColor: t.bgRaised,
              color: t.textPrimary,
            },
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: RADIUS.md,
            backgroundColor: t.bgSurface,
            backgroundImage: 'none',
            border: `1px solid ${t.borderSubtle}`,
            boxShadow: t.shadowSurface,
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: t.bgSurface,
            border: `1px solid ${t.borderSubtle}`,
            borderRadius: RADIUS.md,
            color: t.textPrimary,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(11, 13, 16, 0.86)' : 'rgba(248, 249, 251, 0.88)',
            backdropFilter: 'blur(12px)',
            borderBottom: `1px solid ${t.borderSubtle}`,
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
            borderRight: `1px solid ${t.borderSubtle}`,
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
            marginTop: 6,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: '0.875rem',
            minHeight: 36,
            borderRadius: RADIUS.xs,
            margin: '2px 4px',
            '&:hover': {
              backgroundColor: t.bgRaised,
            },
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: RADIUS.sm,
              backgroundColor: t.bgRaised,
              fontSize: '0.9375rem',
              transition: `border-color 150ms ${EASE_STANDARD}, background-color 150ms ${EASE_STANDARD}`,
              '& fieldset': {
                borderColor: t.borderSubtle,
              },
              '&:hover fieldset': {
                borderColor: t.borderDefault,
              },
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
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS.xs,
            fontSize: '0.75rem',
            fontWeight: 500,
            height: 24,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS.sm,
            border: `1px solid ${t.borderSubtle}`,
            fontSize: '0.875rem',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: t.borderSubtle,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? '#222832' : '#0F141B',
            color: '#EEF1F6',
            fontSize: '0.75rem',
            borderRadius: RADIUS.xs,
            border: `1px solid ${t.borderSubtle}`,
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: '#FFFFFF',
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
    },
  };
};
