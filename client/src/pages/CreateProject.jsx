import { useEffect, useState, useMemo } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { Box, Typography, Button, CircularProgress, useTheme } from '@mui/material';
import { LayoutGrid, X } from 'lucide-react';
import ProjectWizard from '../components/ProjectWizard';
import SEO from '../components/SEO';
import { getTemplate } from '../services/api';
import { FONT_MONO } from '../theme/tokens';

const toInitialData = (template) => {
  if (!template) return null;
  const slug = String(template.name || template.id || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return {
    projectName: template.name || '',
    projectSlug: slug,
    description: template.description || template.tagline || '',
    language: template.language || 'javascript',
    framework: template.framework || 'express',
    useDRF: Boolean(template.useDRF),
    includeAuth: Boolean(template.includeAuth),
    database: { type: template.database?.type || 'mongodb' },
    models: (template.models || []).map((m) => ({
      name: m.name,
      crud: Boolean(m.crud),
      fields: (m.fields || []).map((f) => ({
        name: f.name,
        type: f.type,
        required: Boolean(f.required),
        unique: Boolean(f.unique),
        default: f.default !== undefined && f.default !== null ? String(f.default) : '',
      })),
    })),
  };
};

function CreateProject() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const stateTemplate = location.state?.template || null;
  const templateIdParam = searchParams.get('template');

  const [dismissed, setDismissed] = useState(false);
  const [fetched, setFetched] = useState({ id: null, data: null });

  const needsFetch = Boolean(!dismissed && !stateTemplate && templateIdParam);

  useEffect(() => {
    if (!needsFetch) return;
    let active = true;
    getTemplate(templateIdParam)
      .then((res) => {
        if (!active) return;
        setFetched({ id: templateIdParam, data: res.data?.template || null });
      })
      .catch(() => {
        if (!active) return;
        setFetched({ id: templateIdParam, data: null });
      });
    return () => {
      active = false;
    };
  }, [needsFetch, templateIdParam]);

  const loadingTemplate = needsFetch && fetched.id !== templateIdParam;
  const template = dismissed
    ? null
    : stateTemplate || (fetched.id === templateIdParam ? fetched.data : null);

  const initialData = useMemo(() => toInitialData(template), [template]);

  const handleClearTemplate = () => {
    setDismissed(true);
    if (templateIdParam) {
      searchParams.delete('template');
      setSearchParams(searchParams, { replace: true });
    }
  };

  if (loadingTemplate) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh', gap: 1.5 }}>
        <CircularProgress size={20} />
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem', color: t.textSecondary }}>
          Loading template blueprint…
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <SEO title="New project" description="Configure and generate a new backend project." />

      {template && (
        <Box
          sx={{
            mb: 3,
            px: 2.25,
            py: 1.5,
            backgroundColor: t.accentSubtle,
            border: `1px solid ${t.accentBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <LayoutGrid size={15} strokeWidth={1.7} color={t.accentText} />
            <Box>
              <Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: t.textPrimary }}>
                Pre-filled from template:{' '}
                <Box component="span" sx={{ color: t.accentText }}>
                  {template.name}
                </Box>
              </Typography>
              <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textSecondary }}>
                {template.models?.length || 0} models loaded. Customize any step before generating.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button component={Link} to="/templates" size="small" variant="outlined">
              Switch template
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<X size={13} strokeWidth={1.8} />}
              onClick={handleClearTemplate}
              sx={{ color: t.textSecondary }}
            >
              Start blank
            </Button>
          </Box>
        </Box>
      )}

      <ProjectWizard key={template?.id || 'blank'} initialData={initialData} />
    </Box>
  );
}

export default CreateProject;
