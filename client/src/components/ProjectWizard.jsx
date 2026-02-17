import React, { useState } from 'react';
import { Box, Stepper, Step, StepLabel, Button, Typography, Paper, Alert, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ProjectDetailsStep from './wizard/ProjectDetailsStep';
import DatabaseStep from './wizard/DatabaseStep';
import ModelsStep from './wizard/ModelsStep';
import ReviewStep from './wizard/ReviewStep';
import { createProject, updateProject } from '../services/api';

import TechStackStep from './wizard/TechStackStep';

const steps = ['Tech Stack', 'Project Details', 'Database', 'Data Models', 'Review'];

export default function ProjectWizard({ initialData, isEditMode = false }) {
    const navigate = useNavigate();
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
        models: []
    };

    const [formData, setFormData] = useState(initialData || defaultData);

    const handleNext = async () => {
        if (activeStep === 1) {
            if (!formData.projectName || !formData.projectName.trim()) {
                setError('Project Name is required');
                return;
            }
        }
        setError('');

        if (activeStep === steps.length - 1) {
            await handleSubmit();
        } else {
            setActiveStep((prevActiveStep) => prevActiveStep + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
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
            setError(err.response?.data?.message || 'Failed to save project');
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
                return 'Unknown step';
        }
    };

    return (
        <Box sx={{ width: '100%', maxWidth: 800, mx: 'auto', p: { xs: 1, sm: 2, md: 3 } }}>
            <Paper sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: 4 }}>
                <Typography variant="h4" align="center" gutterBottom>
                    {isEditMode ? 'Edit Project' : 'Create New Project'}
                </Typography>

                <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                <Box sx={{ minHeight: 400 }}>
                    {getStepContent(activeStep)}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Button
                        disabled={activeStep === 0 || loading}
                        onClick={handleBack}
                        sx={{ mr: 1 }}
                    >
                        Back
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} /> : (activeStep === steps.length - 1 ? (isEditMode ? 'Update Project' : 'Create Project') : 'Next')}
                    </Button>
                </Box>
            </Paper>
        </Box>
    );
}
