export const FONT_SANS = "'Archivo', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
export const EASE_STANDARD = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const RADIUS = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
};

export const SPECTRUM = {
  dark: {
    amber: '#F2C94C',
    cyan: '#4CB5E8',
    orange: '#EA8C46',
    emerald: '#3ECF8E',
    crimson: '#E05263',
    indigo: '#9B8CFC',
  },
  light: {
    amber: '#9B6A00',
    cyan: '#0E6B94',
    orange: '#B5500D',
    emerald: '#147A4B',
    crimson: '#B42334',
    indigo: '#5742C9',
  },
};

const STACK_WAVELENGTH = {
  express: 'cyan',
  javascript: 'cyan',
  nest: 'crimson',
  typescript: 'crimson',
  django: 'emerald',
  fastapi: 'emerald',
  python: 'emerald',
  spring_boot: 'amber',
  java: 'amber',
  laravel: 'orange',
  php: 'orange',
  aspnet: 'indigo',
  csharp: 'indigo',
  axum: 'orange',
  rust: 'orange',
};

export const getStackColor = (frameworkOrLang, mode = 'dark') => {
  const palette = SPECTRUM[mode === 'light' ? 'light' : 'dark'];
  const key = STACK_WAVELENGTH[String(frameworkOrLang || '').toLowerCase()] || 'cyan';
  return palette[key];
};

export const TOKENS = {
  dark: {
    bgCanvas: '#111214',
    bgBase: '#15171A',
    bgSurface: '#1B1D21',
    bgRaised: '#22252A',
    bgHover: '#2A2E35',
    borderSubtle: 'rgba(237, 234, 226, 0.09)',
    borderDefault: 'rgba(237, 234, 226, 0.16)',
    borderStrong: 'rgba(237, 234, 226, 0.28)',
    textPrimary: '#EDEAE2',
    textSecondary: '#A8A49B',
    textMuted: '#8B877E',
    accent: '#F2C94C',
    accentHover: '#F7D774',
    accentSubtle: 'rgba(242, 201, 76, 0.11)',
    accentBorder: 'rgba(242, 201, 76, 0.42)',
    accentText: '#F2C94C',
    positive: '#3ECF8E',
    positiveSubtle: 'rgba(62, 207, 142, 0.12)',
    warning: '#EA8C46',
    warningSubtle: 'rgba(234, 140, 70, 0.12)',
    danger: '#E05263',
    dangerSubtle: 'rgba(224, 82, 99, 0.12)',
    info: '#4CB5E8',
    infoSubtle: 'rgba(76, 181, 232, 0.12)',
    btnPrimaryBg: '#F2C94C',
    btnPrimaryText: '#111214',
    btnPrimaryHover: '#F7D774',
    btnSecondaryBg: '#EDEAE2',
    btnSecondaryText: '#111214',
    insetHighlight: 'none',
    shadowSurface: 'none',
    shadowOverlay: '0 18px 44px rgba(0, 0, 0, 0.56)',
    spectrum: SPECTRUM.dark,
  },
  light: {
    bgCanvas: '#E8E6DF',
    bgBase: '#F2F0E9',
    bgSurface: '#FAF9F5',
    bgRaised: '#E9E6DE',
    bgHover: '#DFDCD2',
    borderSubtle: 'rgba(21, 22, 24, 0.10)',
    borderDefault: 'rgba(21, 22, 24, 0.18)',
    borderStrong: 'rgba(21, 22, 24, 0.32)',
    textPrimary: '#151618',
    textSecondary: '#4B4943',
    textMuted: '#605D56',
    accent: '#9B6A00',
    accentHover: '#7D5400',
    accentSubtle: 'rgba(155, 106, 0, 0.09)',
    accentBorder: 'rgba(155, 106, 0, 0.38)',
    accentText: '#8A5D00',
    positive: '#147A4B',
    positiveSubtle: 'rgba(20, 122, 75, 0.09)',
    warning: '#B5500D',
    warningSubtle: 'rgba(181, 80, 13, 0.09)',
    danger: '#B42334',
    dangerSubtle: 'rgba(180, 35, 52, 0.09)',
    info: '#0E6B94',
    infoSubtle: 'rgba(14, 107, 148, 0.09)',
    btnPrimaryBg: '#151618',
    btnPrimaryText: '#FAF9F5',
    btnPrimaryHover: '#2B2D31',
    btnSecondaryBg: '#151618',
    btnSecondaryText: '#FAF9F5',
    insetHighlight: 'none',
    shadowSurface: 'none',
    shadowOverlay: '0 14px 36px rgba(21, 22, 24, 0.12)',
    spectrum: SPECTRUM.light,
  },
};

export const getTokens = (mode = 'dark') => TOKENS[mode === 'light' ? 'light' : 'dark'];
