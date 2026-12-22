import { Box, Typography, Stack, useTheme } from '@mui/material';
import { Database } from 'lucide-react';
import { DATABASE_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../../theme/tokens';

export default function DatabaseStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: t.textPrimary, mb: 0.5 }}>
          Database engine
        </Typography>
        <Typography sx={{ fontSize: '0.86rem', color: t.textSecondary }}>
          Connection modules, environment variables, and model definitions adapt automatically.
        </Typography>
      </Box>

      <Stack spacing={1.5}>
        {DATABASE_CATALOG.map((db) => {
          const isSelected = formData.database?.type === db.id;
          return (
            <Box
              key={db.id}
              component="button"
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                setFormData({
                  ...formData,
                  database: { ...formData.database, type: db.id },
                })
              }
              sx={{
                appearance: 'none',
                position: 'relative',
                width: '100%',
                textAlign: 'left',
                p: 2.25,
                pl: 2.5,
                borderRadius: '4px',
                border: `1px solid ${isSelected ? t.accent : t.borderDefault}`,
                backgroundColor: isSelected ? t.bgRaised : t.bgBase,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 2,
                transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                '&:hover': { borderColor: isSelected ? t.accent : t.borderStrong, backgroundColor: t.bgRaised },
                ...(isSelected
                  ? {
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '2px',
                        backgroundColor: t.accent,
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: '4px',
                        top: 0,
                        bottom: 0,
                        width: '1px',
                        backgroundColor: t.accent,
                      },
                    }
                  : {}),
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <Box
                  sx={{
                    mt: 0.25,
                    color: isSelected ? t.accentText : t.textMuted,
                    flexShrink: 0,
                  }}
                >
                  <Database size={16} strokeWidth={1.7} />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.4 }}>
                    <Typography sx={{ fontSize: '0.94rem', fontWeight: 600, color: t.textPrimary }}>
                      {db.label}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}>
                      {db.engine} · :{db.port}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary, lineHeight: 1.5 }}>
                    {db.description}
                  </Typography>
                </Box>
              </Box>
              <Typography
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.68rem',
                  color: isSelected ? t.accentText : t.textMuted,
                  flexShrink: 0,
                }}
              >
                {isSelected ? 'SELECTED' : 'SELECT'}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
