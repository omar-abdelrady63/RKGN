import { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stack,
  useTheme,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Folder, FileCode2 } from 'lucide-react';
import TechStackStep from './wizard/TechStackStep';
import ProjectDetailsStep from './wizard/ProjectDetailsStep';
import DatabaseStep from './wizard/DatabaseStep';
import ModelsStep from './wizard/ModelsStep';
import ReviewStep from './wizard/ReviewStep';
import { createProject, updateProject } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD } from '../theme/tokens';

const STEPS = [
  { id: 'stack', label: 'Tech stack' },
  { id: 'details', label: 'Project details' },
  { id: 'database', label: 'Database' },
  { id: 'models', label: 'Data models' },
  { id: 'review', label: 'Review' },
];

export default function ProjectWizard({ initialData, isEditMode = false }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const defaultData = {
    projectName: '',
    projectSlug: '',
    description: '',
    language: 'javascript',
    framework: 'express',
    useDRF: false,
    database: { type: 'mongodb' },
    models: [],
  };

  const [formData, setFormData] = useState(initialData || defaultData);

  const stackMeta = getStackMeta(formData.framework || formData.language);
  const dbMeta = getDatabaseMeta(formData.database?.type);

  const validateCurrentStep = () => {
    if (activeStep === 1 && (!formData.projectName || !formData.projectName.trim())) {
      setError('Project name is required before continuing.');
      return false;
    }
    setError('');
    return true;
  };

  const handleNext = async () => {
    if (!validateCurrentStep()) return;

    if (activeStep === STEPS.length - 1) {
      await handleSubmit();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setError('');
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const handleStepClick = (targetIdx) => {
    if (targetIdx === activeStep) return;
    if (targetIdx > activeStep && !validateCurrentStep()) return;
    if (targetIdx > 1 && (!formData.projectName || !formData.projectName.trim())) {
      setError('Enter a project name in step 2 before jumping ahead.');
      setActiveStep(1);
      return;
    }
    setError('');
    setActiveStep(targetIdx);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      if (isEditMode) {
        await updateProject(formData._id, formData);
      } else {
        await createProject(formData);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save project.');
    } finally {
      setLoading(false);
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return <TechStackStep formData={formData} setFormData={setFormData} />;
      case 1:
        return <ProjectDetailsStep formData={formData} setFormData={setFormData} />;
      case 2:
        return <DatabaseStep formData={formData} setFormData={setFormData} />;
      case 3:
        return <ModelsStep formData={formData} setFormData={setFormData} />;
      case 4:
        return <ReviewStep formData={formData} />;
      default:
        return null;
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Button
          variant="text"
          size="small"
          startIcon={<ArrowLeft size={15} strokeWidth={1.6} />}
          onClick={() => navigate('/dashboard')}
          sx={{ mb: 1.5, ml: -1, color: t.textSecondary }}
        >
          Back to projects
        </Button>
        <Typography
          variant="h4"
          sx={{
            fontSize: { xs: '1.5rem', md: '1.75rem' },
            fontWeight: 500,
            letterSpacing: '-0.02em',
            color: t.textPrimary,
            mb: 0.5,
          }}
        >
          {isEditMode ? `Edit ${formData.projectName || 'project'}` : 'Create a backend project'}
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Configure your runtime, database engine, and data models. RKGN builds a complete repository from this blueprint.
        </Typography>
      </Box>

      <Box
        component="nav"
        aria-label="Project creation steps"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(5, minmax(110px, 1fr))', md: 'repeat(5, 1fr)' },
          overflowX: 'auto',
          gap: 1,
          mb: 3.5,
          p: 0.75,
          borderRadius: '10px',
          backgroundColor: t.bgSurface,
          border: `1px solid ${t.borderSubtle}`,
        }}
      >
        {STEPS.map((step, idx) => {
          const isActive = idx === activeStep;
          const isCompleted = idx < activeStep;
          return (
            <Box
              key={step.id}
              component="button"
              type="button"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => handleStepClick(idx)}
              sx={{
                appearance: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1.5,
                py: 1.1,
                borderRadius: '7px',
                border: '1px solid',
                borderColor: isActive ? t.borderDefault : 'transparent',
                backgroundColor: isActive ? t.bgRaised : 'transparent',
                color: isActive ? t.textPrimary : isCompleted ? t.textPrimary : t.textMuted,
                fontFamily: 'inherit',
                fontSize: '0.8125rem',
                fontWeight: isActive ? 500 : 400,
                cursor: 'pointer',
                textAlign: 'left',
                transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                '&:hover': {
                  backgroundColor: t.bgRaised,
                  color: t.textPrimary,
                },
              }}
            >
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: '5px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontFamily: FONT_MONO,
                  fontSize: '0.7rem',
                  backgroundColor: isCompleted
                    ? t.positiveSubtle
                    : isActive
                      ? t.accentSubtle
                      : t.bgCanvas,
                  color: isCompleted
                    ? t.positive
                    : isActive
                      ? t.accentText
                      : t.textMuted,
                  border: '1px solid',
                  borderColor: isCompleted
                    ? 'transparent'
                    : isActive
                      ? t.accentBorder
                      : t.borderSubtle,
                }}
              >
                {isCompleted ? <Check size={12} strokeWidth={2.2} /> : idx + 1}
              </Box>
              <Box component="span" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {step.label}
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 8fr) minmax(280px, 4fr)' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box
          sx={{
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgSurface,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}
            <Box sx={{ minHeight: 340 }}>{getStepContent(activeStep)}</Box>
          </Box>

          <Box
            sx={{
              px: { xs: 2.5, sm: 3.5 },
              py: 2,
              borderTop: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              disabled={activeStep === 0 || loading}
              onClick={handleBack}
              startIcon={<ArrowLeft size={15} strokeWidth={1.6} />}
            >
              Back
            </Button>

            <Typography
              className="tabular-nums"
              sx={{
                fontFamily: FONT_MONO,
                fontSize: '0.75rem',
                color: t.textMuted,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Step {activeStep + 1} of {STEPS.length}
            </Typography>

            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loading}
              endIcon={
                !loading && activeStep < STEPS.length - 1 ? (
                  <ArrowRight size={15} strokeWidth={1.75} />
                ) : null
              }
            >
              {loading ? (
                <CircularProgress size={18} color="inherit" />
              ) : activeStep === STEPS.length - 1 ? (
                isEditMode ? 'Save changes' : 'Create project'
              ) : (
                'Continue'
              )}
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            position: { lg: 'sticky' },
            top: { lg: 24 },
            borderRadius: '12px',
            border: `1px solid ${t.borderSubtle}`,
            backgroundColor: t.bgSurface,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 2.5,
              py: 1.75,
              borderBottom: `1px solid ${t.borderSubtle}`,
              backgroundColor: t.bgCanvas,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: t.textPrimary }}>
              Blueprint summary
            </Typography>
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: t.accentText }}>
              {formData.projectSlug ? `${formData.projectSlug}.zip` : 'draft.zip'}
            </Typography>
          </Box>

          <Box sx={{ p: 2.5 }}>
            <Stack spacing={2}>
              <SummaryRow
                label="Stack"
                value={`${stackMeta.frameworkLabel} (${stackMeta.languageLabel})`}
                sub={formData.framework === 'django' && formData.useDRF ? 'With Django REST Framework' : stackMeta.runtime}
                tokens={t}
              />
              <SummaryRow
                label="Database"
                value={dbMeta.label}
                sub={`${dbMeta.engine} · port ${dbMeta.port}`}
                tokens={t}
              />
              <SummaryRow
                label="Project"
                value={formData.projectName || 'Untitled project'}
                sub={formData.projectSlug ? `/${formData.projectSlug}` : 'Set in step 2'}
                tokens={t}
              />
              <Box>
                <Typography sx={{ fontSize: '0.75rem', color: t.textMuted, mb: 0.75 }}>
                  Data models ({formData.models.length})
                </Typography>
                {formData.models.length === 0 ? (
                  <Typography sx={{ fontSize: '0.8125rem', color: t.textSecondary }}>
                    None defined yet
                  </Typography>
                ) : (
                  <Stack spacing={0.6}>
                    {formData.models.map((m, i) => (
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          px: 1.25,
                          py: 0.65,
                          borderRadius: '6px',
                          backgroundColor: t.bgRaised,
                          border: `1px solid ${t.borderSubtle}`,
                        }}
                      >
                        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.78rem', color: t.textPrimary }}>
                          {m.name || 'Unnamed'}
                        </Typography>
                        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem', color: t.textMuted }}>
                          {m.fields?.length || 0} fields{m.crud ? ' · CRUD' : ''}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Box>

              <Box sx={{ pt: 1.75, borderTop: `1px solid ${t.borderSubtle}` }}>
                <Typography sx={{ fontSize: '0.75rem', color: t.textMuted, mb: 1 }}>
                  Output structure
                </Typography>
                <Stack spacing={0.4}>
                  {stackMeta.tree.slice(0, 6).map((entry) => {
                    const trimmed = entry.trim();
                    const isFolder = trimmed.endsWith('/');
                    const indent = entry.search(/\S/);
                    return (
                      <Box
                        key={entry}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.85,
                          pl: `${Math.min(indent, 4) * 5}px`,
                        }}
                      >
                        {isFolder ? (
                          <Folder size={12} strokeWidth={1.6} color={t.accentText} />
                        ) : (
                          <FileCode2 size={12} strokeWidth={1.6} color={t.textMuted} />
                        )}
                        <Typography
                          sx={{
                            fontFamily: FONT_MONO,
                            fontSize: '0.72rem',
                            color: isFolder ? t.textPrimary : t.textSecondary,
                          }}
                        >
                          {trimmed}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function SummaryRow({ label, value, sub, tokens }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.75rem', color: tokens.textMuted, mb: 0.25 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: tokens.textPrimary }}>
        {value}
      </Typography>
      {sub && (
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: tokens.textSecondary, mt: 0.2 }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}
