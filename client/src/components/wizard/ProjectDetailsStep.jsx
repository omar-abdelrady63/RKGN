import { TextField, Box, Typography, Stack, useTheme } from '@mui/material';
import { FONT_MONO } from '../../theme/tokens';

export default function ProjectDetailsStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
          Project details
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Name your service. The generated slug is used for package manifests and the downloaded ZIP archive.
        </Typography>
      </Box>

      <Stack spacing={2.5}>
        <TextField
          fullWidth
          label="Project name"
          placeholder="e.g. Billing API"
          value={formData.projectName}
          onChange={(e) => {
            const name = e.target.value;
            const slug = name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '');
            setFormData({ ...formData, projectName: name, projectSlug: slug });
          }}
          required
          autoFocus
        />

        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderRadius: '8px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgCanvas,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary }}>
            Generated repository slug
          </Typography>
          <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8125rem', color: t.accentText }}>
            {formData.projectSlug || 'project-slug'}.zip
          </Typography>
        </Box>

        <TextField
          fullWidth
          label="Description"
          placeholder="Short summary included in the generated README.md"
          value={formData.description}
          multiline
          rows={4}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </Stack>
    </Box>
  );
}
