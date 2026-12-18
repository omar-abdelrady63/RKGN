import { Box, Typography, Switch, useTheme } from '@mui/material';
import { Check } from 'lucide-react';
import { STACK_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../../theme/tokens';

export default function TechStackStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleSelectStack = (stack) => {
    setFormData({
      ...formData,
      language: stack.language,
      framework: stack.framework,
      useDRF: stack.framework === 'django' ? formData.useDRF : false,
    });
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
          Select language and framework
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Each language maps to an idiomatic backend framework template with pre-wired routing and database drivers.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 1.75,
        }}
      >
        {STACK_CATALOG.map((stack) => {
          const isSelected = formData.language === stack.language;
          return (
            <Box
              key={stack.language}
              component="button"
              type="button"
              onClick={() => handleSelectStack(stack)}
              aria-pressed={isSelected}
              sx={{
                appearance: 'none',
                textAlign: 'left',
                p: 2.25,
                borderRadius: '10px',
                border: '1px solid',
                borderColor: isSelected ? t.accentBorder : t.borderSubtle,
                backgroundColor: isSelected ? t.accentSubtle : t.bgRaised,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 1.5,
                transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  borderColor: isSelected ? t.accent : t.borderDefault,
                },
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
                  <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: t.textPrimary }}>
                    {stack.frameworkLabel}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Typography
                      sx={{
                        fontFamily: FONT_MONO,
                        fontSize: '0.7rem',
                        color: isSelected ? t.accentText : t.textMuted,
                        px: 0.85,
                        py: 0.2,
                        borderRadius: '4px',
                        backgroundColor: isSelected ? 'transparent' : t.bgSurface,
                        border: `1px solid ${isSelected ? t.accentBorder : t.borderSubtle}`,
                      }}
                    >
                      {stack.languageLabel}
                    </Typography>
                    {isSelected && (
                      <Box
                        sx={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          bgcolor: t.accent,
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Check size={11} strokeWidth={2.5} />
                      </Box>
                    )}
                  </Box>
                </Box>
                <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary, lineHeight: 1.5 }}>
                  {stack.summary}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pt: 1.25,
                  borderTop: `1px solid ${t.borderSubtle}`,
                  fontFamily: FONT_MONO,
                  fontSize: '0.7rem',
                  color: t.textMuted,
                }}
              >
                <span>{stack.runtime}</span>
                <span>{stack.orm}</span>
              </Box>
            </Box>
          );
        })}
      </Box>

      {formData.framework === 'django' && (
        <Box
          sx={{
            mt: 2.5,
            p: 2,
            borderRadius: '10px',
            border: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgRaised,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: t.textPrimary }}>
              Include Django REST Framework (DRF)
            </Typography>
            <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary }}>
              Adds serializer classes, ViewSets, and REST API router bindings to the generated Django app.
            </Typography>
          </Box>
          <Switch
            checked={Boolean(formData.useDRF)}
            onChange={(e) => setFormData({ ...formData, useDRF: e.target.checked })}
            inputProps={{ 'aria-label': 'Include Django REST Framework' }}
          />
        </Box>
      )}
    </Box>
  );
}
