import { Box, Typography, useTheme } from '@mui/material';
import { FONT_MONO } from '../../theme/tokens';

export default function BrandMark({
  size = 24,
  showWordmark = true,
  showTag = false,
  variant = 'mark',
  color,
}) {
  const theme = useTheme();
  const isLight = theme?.palette?.mode === 'light';
  const accentColor = isLight && variant !== 'tile' ? '#2563EB' : '#3B82F6';

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        color: color || 'text.primary',
        userSelect: 'none',
      }}
    >
      {variant === 'tile' ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="0.5"
            y="0.5"
            width="31"
            height="31"
            rx="7.5"
            fill="#0B0D10"
            stroke="rgba(238,241,246,0.16)"
          />
          <path
            d="M8 7.2C8 6.76 8.36 6.4 8.8 6.4H19.6L24.4 11.2V13.4L19.6 18.2H12.4V24.8C12.4 25.24 12.04 25.6 11.6 25.6H8.8C8.36 25.6 8 25.24 8 24.8V7.2ZM12.4 10.3V14.3H18.2L20 12.5V12.1L18.2 10.3H12.4Z"
            fill="#EEF1F6"
          />
          <path d="M15.1 19.6H20L24.6 25.6H19.7L15.1 19.6Z" fill="#3B82F6" />
        </svg>
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M5 5C5 4.44772 5.44772 4 6 4H20.5L26.5 10V13L20.5 19H10.5V27C10.5 27.5523 10.0523 28 9.5 28H6C5.44772 28 5 27.5523 5 27V5ZM10.5 9V14H18.8L21 11.8V11.2L18.8 9H10.5Z"
            fill="currentColor"
          />
          <path d="M14.2 20.6H20.4L26.5 28H20.3L14.2 20.6Z" fill={accentColor} />
        </svg>
      )}

      {showWordmark && (
        <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.9 }}>
          <Typography
            component="span"
            sx={{
              fontWeight: 600,
              fontSize: size >= 28 ? '1.125rem' : '1rem',
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: 'inherit',
            }}
          >
            RKGN
          </Typography>
          {showTag && (
            <Typography
              component="span"
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.6875rem',
                color: isLight && variant !== 'tile' ? '#5E6775' : '#828C9E',
                lineHeight: 1,
              }}
            >
              arch
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
