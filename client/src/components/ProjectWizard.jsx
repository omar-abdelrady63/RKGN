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
import { ArrowLeft, ArrowRight, Folder, FileCode2 } from 'lucide-react';
import TechStackStep from './wizard/TechStackStep';
import ProjectDetailsStep from './wizard/ProjectDetailsStep';
import DatabaseStep from './wizard/DatabaseStep';
import ModelsStep from './wizard/ModelsStep';
import ReviewStep from './wizard/ReviewStep';
import { createProject, updateProject } from '../services/api';
import { getStackMeta, getDatabaseMeta } from '../data/stacks';
import { FONT_MONO, EASE_STANDARD, getStackColor } from '../theme/tokens';

const STEPS = [
  { id: 'stack', label: 'Tech stack' },
  { id: 'details', label: 'Details' },
  { id: 'database', label: 'Database' },
  { id: 'models', label: 'Models' },
  { id: 'review', label: 'Review' },
];

export default function ProjectWizard({ initialData, isEditMode = false }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const t = theme.palette.rkgn;
  const mode = theme.palette.mode;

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
    includeAuth: false,
    database: { type: 'mongodb' },
    models: [],
  };

  const [formData, setFormData] = useState(initialData || defaultData);

  const stackMeta = getStackMeta(formData.framework || formData.language);
  const dbMeta = getDatabaseMeta(formData.database?.type);
  const stackColor = getStackColor(stackMeta.framework, mode);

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
      <Box sx={{ pb: 2.5, mb: 3, borderBottom: `1px solid ${t.borderDefault}` }}>
        <Button
          variant="text"
          size="small"
          startIcon={<ArrowLeft size={14} strokeWidth={1.7} />}
          onClick={() => navigate('/dashboard')}
          sx={{ mb: 1.25, ml: -1, color: t.textSecondary }}
        >
          Back to projects
        </Button>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: { xs: '1.5rem', md: '1.75rem' },
            fontWeight: 600,
            letterSpacing: '-0.025em',
            color: t.textPrimary,
            mb: 0.5,
          }}
        >
          {isEditMode ? `Edit ${formData.projectName || 'project'}` : 'Create a backend project'}
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: t.textSecondary }}>
          Configure runtime, database engine, and data models to scaffold a complete repository.
        </Typography>
      </Box>

      {/* Calibrated 5-Step Emission Rail */}
      <Box
        component="nav"
        aria-label="Project creation steps"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(5, minmax(108px, 1fr))', md: 'repeat(5, 1fr)' },
          overflowX: 'auto',
          mb: 3,
          border: `1px solid ${t.borderDefault}`,
          backgroundColor: t.bgCanvas,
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
                position: 'relative',
                textAlign: 'left',
                px: 2,
                py: 1.5,
                border: 'none',
                borderRight: idx < STEPS.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                backgroundColor: isActive ? t.bgSurface : 'transparent',
                color: isActive ? t.textPrimary : isCompleted ? t.textSecondary : t.textMuted,
                cursor: 'pointer',
                transition: `background-color 140ms ${EASE_STANDARD}, color 140ms ${EASE_STANDARD}`,
                '&:hover': { backgroundColor: isActive ? t.bgSurface : t.bgBase, color: t.textPrimary },
                ...(isActive
                  ? {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: '2px',
                        backgroundColor: t.accent,
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: '4px',
                        height: '1px',
                        backgroundColor: t.accent,
                      },
                    }
                  : isCompleted
                  ? {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: '2px',
                        backgroundColor: t.positive,
                      },
                    }
                  : {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        borderBottom: `1px dashed ${t.borderDefault}`,
                      },
                    }),
              }}
            >
              <Typography
                className="tabular-nums"
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.67rem',
                  color: isActive ? t.accentText : isCompleted ? t.positive : t.textMuted,
                  mb: 0.3,
                }}
              >
                {isCompleted ? 'DONE' : `STEP ${idx + 1}/5`}
              </Typography>
              <Typography sx={{ fontSize: '0.84rem', fontWeight: isActive ? 600 : 500, whiteSpace: 'nowrap' }}>
                {step.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      {/* Main 2-Column Split: Active Step + Sticky Live Blueprint Manifest */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 308px' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box>
          <Box
            sx={{
              p: { xs: 2.25, sm: 3.5 },
              border: `1px solid ${t.borderDefault}`,
              backgroundColor: t.bgSurface,
            }}
          >
            {getStepContent(activeStep)}
          </Box>

          <Box
            sx={{
              mt: 2,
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
              startIcon={<ArrowLeft size={15} strokeWidth={1.7} />}
            >
              Back
            </Button>

            <Button
              variant="contained"
              disabled={loading}
              onClick={handleNext}
              startIcon={loading ? <CircularProgress size={14} color="inherit" /> : null}
              endIcon={!loading && activeStep < STEPS.length - 1 ? <ArrowRight size={15} strokeWidth={2} /> : null}
            >
              {loading
                ? 'Saving…'
                : activeStep === STEPS.length - 1
                ? isEditMode
                  ? 'Save changes'
                  : 'Generate project'
                : 'Continue'}
            </Button>
          </Box>
        </Box>

        {/* Live Blueprint Manifest */}
        <Box
          sx={{
            position: { lg: 'sticky' },
            top: { lg: 24 },
            border: `1px solid ${t.borderDefault}`,
            backgroundColor: t.bgCanvas,
          }}
        >
          <Box
            sx={{
              px: 2.25,
              py: 1.25,
              borderBottom: `1px solid ${t.borderDefault}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', letterSpacing: '0.07em', color: t.textMuted }}>
              LIVE MANIFEST
            </Typography>
            <Box sx={{ width: '2px', height: 12, backgroundColor: stackColor }} />
          </Box>

          <Stack sx={{ px: 2.25, py: 2 }} spacing={1.5}>
            {[
              { label: 'PROJECT', value: formData.projectName || 'Untitled service', mono: false },
              { label: 'ARCHIVE', value: `${formData.projectSlug || 'project'}.zip`, mono: true },
              {
                label: 'STACK',
                value: `${stackMeta.frameworkLabel}${formData.framework === 'django' && formData.useDRF ? ' + DRF' : ''}`,
                mono: false,
              },
              { label: 'DATABASE', value: `${dbMeta.label} :${dbMeta.port}`, mono: true },
              {
                label: 'AUTH',
                value: formData.includeAuth ? 'JWT Bearer' : 'Disabled',
                mono: true,
              },
              {
                label: 'MODELS',
                value: `${formData.models.length} ${formData.models.length === 1 ? 'entity' : 'entities'}`,
                mono: true,
              },
            ].map((row) => (
              <Box
                key={row.label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.67rem', color: t.textMuted }}>
                  {row.label}
                </Typography>
                <Typography
                  className="tabular-nums"
                  sx={{
                    fontFamily: row.mono ? FONT_MONO : 'inherit',
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    color: t.textPrimary,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.value}
                </Typography>
              </Box>
            ))}
          </Stack>

          <Box sx={{ px: 2.25, py: 1.75, borderTop: `1px solid ${t.borderSubtle}`, backgroundColor: t.bgBase }}>
            <Typography
              sx={{ fontFamily: FONT_MONO, fontSize: '0.67rem', letterSpacing: '0.07em', color: t.textMuted, mb: 1 }}
            >
              PROJECTED TREE
            </Typography>
            <Stack spacing={0.45}>
              {stackMeta.tree.slice(0, 6).map((entry) => {
                const isFolder = entry.trim().endsWith('/');
                const indent = entry.match(/^\s*/)[0].length;
                return (
                  <Box
                    key={entry}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      pl: `${indent * 6}px`,
                      fontFamily: FONT_MONO,
                      fontSize: '0.72rem',
                      color: isFolder ? t.textSecondary : t.textMuted,
                    }}
                  >
                    {isFolder ? <Folder size={12} strokeWidth={1.6} /> : <FileCode2 size={12} strokeWidth={1.6} />}
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.trim()}
                    </span>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
