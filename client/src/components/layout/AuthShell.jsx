import { Box, Typography, Stack, useTheme } from '@mui/material';
import { STACK_CATALOG } from '../../data/stacks';
import { FONT_MONO, getStackColor } from '../../theme/tokens';
import BrandMark from '../common/BrandMark';

export default function AuthShell({ title, subtitle, children }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 480px) 1fr' },
        minHeight: 'calc(100vh - 56px)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2.5, sm: 4 },
          py: { xs: 5, md: 6 },
          backgroundColor: t.bgBase,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 380 }}>
          <Box sx={{ mb: 3.5 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontSize: { xs: '1.5rem', sm: '1.75rem' },
                fontWeight: 600,
                letterSpacing: '-0.025em',
                color: t.textPrimary,
                mb: 0.75,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary, lineHeight: 1.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {children}
        </Box>
      </Box>

      <Box
        className="rkgn-continuum"
        sx={{
          display: { xs: 'none', lg: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          backgroundColor: t.bgCanvas,
          borderLeft: `1px solid ${t.borderDefault}`,
          color: t.textPrimary,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandMark size={26} variant="tile" showWordmark={false} />
          <Typography
            sx={{
              fontFamily: FONT_MONO,
              fontSize: '0.72rem',
              color: t.textMuted,
              letterSpacing: '0.06em',
            }}
          >
            6 STACKS · 3 ENGINES · MONACO IDE
          </Typography>
        </Box>

        <Box sx={{ maxWidth: 520 }}>
          <Typography
            sx={{
              fontSize: '1.75rem',
              fontWeight: 600,
              letterSpacing: '-0.025em',
              lineHeight: 1.18,
              color: t.textPrimary,
              mb: 4,
              textWrap: 'balance',
            }}
          >
            Configure stacks, model schemas, and inspect generated repositories before export.
          </Typography>

          <Box
            sx={{
              border: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgSurface,
            }}
          >
            <Box
              sx={{
                px: 2,
                py: 1.1,
                borderBottom: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgBase,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                spec / supported-targets
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.positive }}>
                READY
              </Typography>
            </Box>

            <Stack>
              {STACK_CATALOG.map((stack, idx) => {
                const lineColor = getStackColor(stack.framework, mode);
                return (
                  <Box
                    key={stack.framework}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '4px 128px 1fr auto',
                      alignItems: 'center',
                      columnGap: 2,
                      pr: 2,
                      py: 1.15,
                      borderBottom: idx < STACK_CATALOG.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                    }}
                  >
                    <Box sx={{ width: '2px', height: 22, backgroundColor: lineColor }} />
                    <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
                      {stack.frameworkLabel}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.74rem', color: t.textSecondary }}>
                      {stack.orm}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                      {stack.ext}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Box>

        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
          MongoDB · PostgreSQL · MySQL · ZIP &amp; GitHub Export
        </Typography>
      </Box>
    </Box>
  );
}
