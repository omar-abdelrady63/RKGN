import { Box, Typography, Stack, useTheme } from '@mui/material';
import { getStackMeta, getDatabaseMeta } from '../../data/stacks';
import { FONT_MONO } from '../../theme/tokens';

function ManifestField({ label, value, mono = false, tokens }) {
  return (
    <Box>
      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.67rem', letterSpacing: '0.07em', color: tokens.textMuted, mb: 0.35 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: mono ? FONT_MONO : 'inherit',
          fontSize: '0.86rem',
          fontWeight: 500,
          color: tokens.textPrimary,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export default function ReviewStep({ formData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const stackMeta = getStackMeta(formData.framework || formData.language);
  const dbMeta = getDatabaseMeta(formData.database?.type);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: t.textPrimary, mb: 0.5 }}>
          Review architecture manifest
        </Typography>
        <Typography sx={{ fontSize: '0.86rem', color: t.textSecondary }}>
          Verify your specification below before generating and saving this repository.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 2.25,
          p: 2.5,
          mb: 3,
          border: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <ManifestField label="PROJECT NAME" value={formData.projectName} tokens={t} />
        <ManifestField label="ARCHIVE SLUG" value={`${formData.projectSlug || 'project'}.zip`} mono tokens={t} />
        <ManifestField
          label="FRAMEWORK"
          value={`${stackMeta.frameworkLabel} (${stackMeta.languageLabel})${formData.framework === 'django' && formData.useDRF ? ' + DRF' : ''}`}
          tokens={t}
        />
        <ManifestField label="DATABASE" value={`${dbMeta.label} (${dbMeta.engine})`} tokens={t} />
        <ManifestField
          label="AUTHENTICATION"
          value={formData.includeAuth ? 'JWT Bearer (Register, Login, Protected CRUD)' : 'None (Open API)'}
          tokens={t}
        />
        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <ManifestField label="DESCRIPTION" value={formData.description || 'No description provided.'} tokens={t} />
        </Box>
      </Box>

      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', letterSpacing: '0.07em', color: t.textMuted, mb: 1.25 }}>
        DATA MODELS ({formData.models.length})
      </Typography>

      {formData.models.length === 0 ? (
        <Box sx={{ p: 2.5, border: `1px solid ${t.borderSubtle}`, backgroundColor: t.bgCanvas }}>
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
            No custom models defined. A clean starter layout will be generated.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {formData.models.map((model, idx) => (
            <Box key={idx} sx={{ border: `1px solid ${t.borderDefault}`, backgroundColor: t.bgCanvas }}>
              <Box
                sx={{
                  px: 2,
                  py: 1.1,
                  borderBottom: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgRaised,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.82rem', fontWeight: 600, color: t.textPrimary }}>
                  {model.name}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.68rem',
                    color: model.crud ? t.positive : t.textMuted,
                  }}
                >
                  {model.crud ? 'CRUD ON' : 'SCHEMA ONLY'}
                </Typography>
              </Box>
              <Box sx={{ px: 2, py: 1.25 }}>
                {model.fields.length === 0 ? (
                  <Typography sx={{ fontSize: '0.8rem', color: t.textMuted }}>No fields defined</Typography>
                ) : (
                  <Stack spacing={0.65}>
                    {model.fields.map((field, fIndex) => (
                      <Box
                        key={fIndex}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          fontFamily: FONT_MONO,
                          fontSize: '0.76rem',
                        }}
                      >
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                          <Box component="span" sx={{ color: t.textPrimary }}>
                            {field.name || 'unnamed'}
                          </Box>
                          <Box component="span" sx={{ color: t.info }}>
                            {field.type}
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, color: t.textMuted, fontSize: '0.7rem' }}>
                          {field.required && <span>req</span>}
                          {field.unique && <span>uniq</span>}
                          {field.default && <span>= {field.default}</span>}
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
