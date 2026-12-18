import { Box, Typography, Stack, useTheme } from '@mui/material';
import { Folder, FileCode2, Check } from 'lucide-react';
import { FONT_MONO, TOKENS } from '../../theme/tokens';
import BrandMark from '../common/BrandMark';

const dark = TOKENS.dark;

export default function AuthShell({ title, subtitle, children }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
        minHeight: 'calc(100vh - 60px)',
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
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Box sx={{ mb: 3.5 }}>
            <Typography
              variant="h4"
              sx={{
                fontSize: { xs: '1.5rem', sm: '1.75rem' },
                fontWeight: 500,
                letterSpacing: '-0.02em',
                color: t.textPrimary,
                mb: 0.75,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography sx={{ fontSize: '0.9rem', color: t.textSecondary }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {children}
        </Box>
      </Box>

      <Box
        className="rkgn-blueprint-grid"
        sx={{
          display: { xs: 'none', lg: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          backgroundColor: dark.bgCanvas,
          borderLeft: `1px solid ${t.borderSubtle}`,
          color: dark.textPrimary,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 460 }}>
          <Box sx={{ mb: 2.5 }}>
            <BrandMark size={34} variant="tile" showWordmark={false} />
          </Box>
          <Typography
            sx={{
              fontSize: '1.5rem',
              fontWeight: 500,
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
              color: dark.textPrimary,
              mb: 3.5,
              textWrap: 'balance',
            }}
          >
            Configure stacks, model schemas, and inspect generated repositories before export
          </Typography>

          <Box
            sx={{
              borderRadius: '12px',
              border: `1px solid ${dark.borderDefault}`,
              backgroundColor: dark.bgSurface,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                px: 2.25,
                py: 1.5,
                borderBottom: `1px solid ${dark.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: dark.bgBase,
              }}
            >
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.78rem', color: dark.textPrimary }}>
                inventory-service
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: dark.textMuted }}>
                NestJS / PostgreSQL
              </Typography>
            </Box>

            <Box sx={{ p: 2.25 }}>
              <Stack spacing={0.75} sx={{ mb: 2.5 }}>
                {[
                  { icon: Folder, label: 'src/products/', muted: false },
                  { icon: FileCode2, label: 'src/products/product.entity.ts', muted: false },
                  { icon: FileCode2, label: 'src/products/products.controller.ts', muted: false },
                  { icon: FileCode2, label: 'src/products/products.service.ts', muted: true },
                  { icon: FileCode2, label: 'src/app.module.ts', muted: true },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <Box key={row.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Icon size={14} strokeWidth={1.6} color={row.muted ? dark.textMuted : dark.accentText} />
                      <Typography
                        sx={{
                          fontFamily: FONT_MONO,
                          fontSize: '0.78rem',
                          color: row.muted ? dark.textSecondary : dark.textPrimary,
                        }}
                      >
                        {row.label}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>

              <Box
                sx={{
                  pt: 1.75,
                  borderTop: `1px solid ${dark.borderSubtle}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: dark.positive }}>
                  <Check size={14} strokeWidth={2} />
                  <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: 'inherit' }}>
                    CRUD routes generated
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: dark.textMuted }}>
                  Monaco IDE ready
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
