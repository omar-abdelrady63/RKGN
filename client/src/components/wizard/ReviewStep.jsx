import { Box, Typography, Stack, useTheme } from '@mui/material';
import { getStackMeta, getDatabaseMeta } from '../../data/stacks';
import { FONT_MONO } from '../../theme/tokens';

export default function ReviewStep({ formData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const stackMeta = getStackMeta(formData.framework || formData.language);
  const dbMeta = getDatabaseMeta(formData.database?.type);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
          Review architecture manifest
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Verify your configuration below before generating and saving this project.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 2,
          p: 2.5,
          mb: 3,
          borderRadius: '10px',
          border: `1px solid ${t.borderSubtle}`,
          backgroundColor: t.bgCanvas,
        }}
      >
        <ManifestField label="Project name" value={formData.projectName} tokens={t} />
        <ManifestField label="Archive slug" value={`${formData.projectSlug || 'project'}.zip`} mono tokens={t} />
        <ManifestField
          label="Framework"
          value={`${stackMeta.frameworkLabel} (${stackMeta.languageLabel})${formData.framework === 'django' && formData.useDRF ? ' + DRF' : ''}`}
          tokens={t}
        />
        <ManifestField label="Database" value={`${dbMeta.label} (${dbMeta.engine})`} tokens={t} />
        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <ManifestField
            label="Description"
            value={formData.description || 'No description provided.'}
            tokens={t}
          />
        </Box>
      </Box>

      <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, color: t.textPrimary, mb: 1.5 }}>
        Data models ({formData.models.length})
      </Typography>

      {formData.models.length === 0 ? (
        <Box
          sx={{
            p: 2.5,
            borderRadius: '10px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgCanvas,
          }}
        >
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
            No custom models defined. A clean starter layout will be generated.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {formData.models.map((model, idx) => (
            <Box
              key={idx}
              sx={{
                borderRadius: '10px',
                border: `1px solid ${t.borderSubtle}`,
                backgroundColor: t.bgCanvas,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  borderBottom: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgRaised,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
                  {model.name}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.7rem',
                    color: model.crud ? t.positive : t.textMuted,
                    px: 1,
                    py: 0.25,
                    borderRadius: '4px',
                    backgroundColor: model.crud ? t.positiveSubtle : t.bgSurface,
                  }}
                >
                  {model.crud ? 'CRUD enabled' : 'Schema only'}
                </Typography>
              </Box>

              <Box sx={{ px: 2, py: 1.25 }}>
                {model.fields.length === 0 ? (
                  <Typography sx={{ fontSize: '0.8125rem', color: t.textMuted }}>
                    No fields defined
                  </Typography>
                ) : (
                  <Stack spacing={0.75}>
                    {model.fields.map((field, fIndex) => (
                      <Box
                        key={fIndex}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          fontFamily: FONT_MONO,
                          fontSize: '0.78rem',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box component="span" sx={{ color: t.textPrimary }}>
                            {field.name || 'unnamed'}
                          </Box>
                          <Box component="span" sx={{ color: t.accentText }}>
                            {field.type}
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: t.textMuted, fontSize: '0.72rem' }}>
                          {field.required && <span>required</span>}
                          {field.unique && <span>unique</span>}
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

function ManifestField({ label, value, mono = false, tokens }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.75rem', color: tokens.textMuted, mb: 0.35 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: mono ? FONT_MONO : 'inherit',
          fontSize: '0.875rem',
          fontWeight: 500,
          color: tokens.textPrimary,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
