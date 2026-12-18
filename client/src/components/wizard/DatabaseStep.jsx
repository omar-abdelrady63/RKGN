import { Box, Typography, Stack, useTheme } from '@mui/material';
import { Database, Check } from 'lucide-react';
import { DATABASE_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../../theme/tokens';

export default function DatabaseStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
          Database engine
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Choose the primary database. Connection modules, environment variables, and model definitions adapt automatically.
        </Typography>
      </Box>

      <Stack spacing={1.75}>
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
                width: '100%',
                textAlign: 'left',
                p: 2.25,
                borderRadius: '10px',
                border: '1px solid',
                borderColor: isSelected ? t.accentBorder : t.borderSubtle,
                backgroundColor: isSelected ? t.accentSubtle : t.bgRaised,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 2,
                transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  borderColor: isSelected ? t.accent : t.borderDefault,
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '8px',
                    backgroundColor: t.bgSurface,
                    border: `1px solid ${isSelected ? t.accentBorder : t.borderSubtle}`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isSelected ? t.accentText : t.textMuted,
                    flexShrink: 0,
                  }}
                >
                  <Database size={17} strokeWidth={1.6} />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
                    <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: t.textPrimary }}>
                      {db.label}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.textMuted }}>
                      {db.engine} · :{db.port}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, lineHeight: 1.5 }}>
                    {db.description}
                  </Typography>
                </Box>
              </Box>

              {isSelected && (
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    bgcolor: t.accent,
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    mt: 0.25,
                  }}
                >
                  <Check size={12} strokeWidth={2.5} />
                </Box>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
