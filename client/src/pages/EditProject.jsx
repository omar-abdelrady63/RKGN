import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, CircularProgress, Alert } from '@mui/material';
import ProjectWizard from '../components/ProjectWizard';
import SEO from '../components/SEO';
import { getProject } from '../services/api';

export default function EditProject() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await getProject(id);
        setProject(res.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load project configuration.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <SEO title={`Edit ${project?.projectName || 'project'}`} description="Update backend project configuration." />
      {project && <ProjectWizard initialData={project} isEditMode={true} />}
    </Box>
  );
}
