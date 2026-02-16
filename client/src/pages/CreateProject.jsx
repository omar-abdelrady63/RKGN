import { Typography, Paper, Box } from '@mui/material';
import ProjectWizard from '../components/ProjectWizard';
import SEO from '../components/SEO';

function CreateProject() {
    return (
        <Box>
            <SEO title="Create Project" description="Start a new backend project." />
            <ProjectWizard />
        </Box>
    );
}

export default CreateProject;
