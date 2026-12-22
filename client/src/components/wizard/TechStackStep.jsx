import { Box, Typography, Switch, useTheme } from '@mui/material';
import { STACK_CATALOG } from '../../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../../theme/tokens';

export default function TechStackStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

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
        <Typography variant="h6" sx={{ fontWeight: 600, color: t.textPrimary, mb: 0.5 }}>
          Select language and framework
        </Typography>
        <Typography sx={{ fontSize: '0.86rem', color: t.textSecondary }}>
          Each language maps to an idiomatic backend template with pre-wired routing and database drivers.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: 1.5,
        }}
      >
        {STACK_CATALOG.map((stack) => {
          const isSelected = formData.framework === stack.framework;
          const lineColor = getStackColor(stack.framework, mode);
          return (
            <Box
              key={stack.framework}
              component="button"
              type="button"
              onClick={() => handleSelectStack(stack)}
              aria-pressed={isSelected}
              sx={{
                appearance: 'none',
                position: 'relative',
                textAlign: 'left',
                p: 2.25,
                pl: 2.5,
                borderRadius: '4px',
                border: `1px solid ${isSelected ? lineColor : t.borderDefault}`,
                backgroundColor: isSelected ? t.bgRaised : t.bgBase,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 1.5,
                transition: `border-color 140ms ${EASE_STANDARD}, background-color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  borderColor: isSelected ? lineColor : t.borderStrong,
                  backgroundColor: t.bgRaised,
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: isSelected ? '2px' : '1px',
                  backgroundColor: lineColor,
                },
                ...(isSelected
                  ? {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: '4px',
                        top: 0,
                        bottom: 0,
                        width: '1px',
                        backgroundColor: lineColor,
                      },
                    }
                  : {}),
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
                  <Typography sx={{ fontSize: '0.94rem', fontWeight: 600, color: t.textPrimary }}>
                    {stack.frameworkLabel}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONT_MONO,
                      fontSize: '0.68rem',
                      color: isSelected ? lineColor : t.textMuted,
                    }}
                  >
                    {stack.languageLabel}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary, lineHeight: 1.5 }}>
                  {stack.summary}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pt: 1.15,
                  borderTop: `1px solid ${t.borderSubtle}`,
                  fontFamily: FONT_MONO,
                  fontSize: '0.68rem',
                  color: t.textMuted,
                }}
              >
                <span>{stack.runtime}</span>
                <span>{stack.ext}</span>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box
        sx={{
          mt: 2.5,
          p: 2,
          border: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgBase,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: t.textPrimary }}>
            Include JWT Authentication
          </Typography>
          <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>
            Adds register, login, and /me endpoints with password hashing and protects generated CRUD routes with Bearer tokens.
          </Typography>
        </Box>
        <Switch
          checked={Boolean(formData.includeAuth)}
          onChange={(e) => setFormData({ ...formData, includeAuth: e.target.checked })}
          inputProps={{ 'aria-label': 'Include JWT Authentication' }}
        />
      </Box>

      {formData.framework === 'django' && (
        <Box
          sx={{
            mt: 2.5,
            p: 2,
            border: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgBase,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: t.textPrimary }}>
              Include Django REST Framework (DRF)
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>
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
