import { Box, Typography, useTheme } from '@mui/material';
import { FONT_MONO } from '../../theme/tokens';

export default function BrandMark({
  size = 22,
  showWordmark = true,
  showTag = false,
  variant = 'mark',
  color,
}) {
  const theme = useTheme();
  const isLight = theme?.palette?.mode === 'light';
  const accentColor =
    variant === 'tile' ? '#F2C94C' : theme?.palette?.rkgn?.accent || (isLight ? '#9B6A00' : '#F2C94C');

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.1,
        color: color || 'text.primary',
        userSelect: 'none',
      }}
    >
      {variant === 'tile' ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 256 256"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="4"
            width="248"
            height="248"
            rx="32"
            fill="#111214"
            stroke="rgba(237,234,226,0.22)"
            strokeWidth="8"
          />
          <g transform="translate(41 41) scale(0.68)">
            <path fill="#F2C94C" d="M24 20 H44 V236 H24 Z" />
            <path
              fill="#EDEAE2"
              fillRule="evenodd"
              d="M68 20 H168 A64 64 0 0 1 168 148 H110 V236 H68 Z M110 60 H162 A24 24 0 0 1 162 108 H110 Z"
            />
            <path fill="#EDEAE2" d="M110 168 H164 L232 236 H178 Z" />
          </g>
        </svg>
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 256 256"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path fill={accentColor} d="M24 20 H44 V236 H24 Z" />
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M68 20 H168 A64 64 0 0 1 168 148 H110 V236 H68 Z M110 60 H162 A24 24 0 0 1 162 108 H110 Z"
          />
          <path fill="currentColor" d="M110 168 H164 L232 236 H178 Z" />
        </svg>
      )}

      {showWordmark && (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.9 }}>
          <Typography
            component="span"
            sx={{
              fontWeight: 700,
              fontSize: size >= 28 ? '1.05rem' : '0.95rem',
              letterSpacing: '-0.02em',
              lineHeight: 1,
              color: 'inherit',
            }}
          >
            RKGN
          </Typography>
          {showTag && (
            <>
              <Box
                aria-hidden="true"
                sx={{
                  width: '1px',
                  height: 12,
                  backgroundColor:
                    isLight && variant !== 'tile' ? 'rgba(21,22,24,0.22)' : 'rgba(237,234,226,0.22)',
                }}
              />
              <Typography
                component="span"
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.6875rem',
                  color: isLight && variant !== 'tile' ? '#605D56' : '#8B877E',
                  lineHeight: 1,
                }}
              >
                spec
              </Typography>
            </>
          )}
        </Box>
      )}
    </Box>
  );
}
