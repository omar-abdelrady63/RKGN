import { useEffect, useState } from 'react';
import { Typography, Grid, Box, Skeleton, IconButton, Menu, MenuItem, Alert } from '@mui/material';
import { MoreVert as MoreVertIcon, Add as AddIcon, Folder as FolderIcon, Download as DownloadIcon, Edit as EditIcon, Delete as DeleteIcon, StarBorder as StarIcon } from '@mui/icons-material';
import { getProjects, deleteProject, downloadProject } from '../services/api';
import { Link } from 'react-router-dom';
import CardWrapper from '../components/common/CardWrapper';
import CustomButton from '../components/common/CustomButton';
import Swal from 'sweetalert2';
import SEO from '../components/SEO';

export default function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedProject, setSelectedProject] = useState(null);

    const fetchProjects = async () => {
        try {
            const res = await getProjects();
            setProjects(Array.isArray(res.data) ? res.data : []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch projects');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleMenuOpen = (event, project) => {
        setAnchorEl(event.currentTarget);
        setSelectedProject(project);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedProject(null);
    };

    const handleDelete = async (projectId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await deleteProject(projectId || selectedProject._id);
                fetchProjects();
                Swal.fire(
                    'Deleted!',
                    'Your project has been deleted.',
                    'success'
                );
            } catch (err) {
                console.error(err);
                Swal.fire({
                    icon: 'error',
                    title: 'Delete Failed',
                    text: 'Failed to delete project',
                });
            }
        }
        handleMenuClose();
    };

    const handleDownload = async (project = selectedProject) => {
        if (project) {
            try {
                const response = await downloadProject(project._id);
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${project.projectSlug || 'project'}.zip`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            } catch (err) {
                console.error(err);
                Swal.fire({
                    icon: 'error',
                    title: 'Download Failed',
                    text: 'Failed to download project',
                });
            }
        }
        handleMenuClose();
    };

    return (
        <Box>
            <SEO title="Dashboard" description="Manage your backend projects." />
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2, mb: 4 }}>
                <Typography variant="h4" fontWeight="700" sx={{ mb: { xs: 1, sm: 0 } }}>My Projects</Typography>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                    <CustomButton
                        component="a"
                        href="https://github.com/omar-abdelrady63/RKGN"
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outlined"
                        startIcon={<StarIcon />}
                        sx={{
                            borderColor: 'primary.main',
                            color: 'primary.main',
                            '&:hover': {
                                borderColor: 'primary.dark',
                                backgroundColor: 'rgba(25, 118, 210, 0.08)'
                            }
                        }}
                    >
                        Star on GitHub
                    </CustomButton>
                    <CustomButton
                        component={Link}
                        to="/create"
                        startIcon={<AddIcon />}
                    >
                        New Project
                    </CustomButton>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Grid container spacing={3}>
                {loading ? (
                    Array.from(new Array(6)).map((_, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2, mb: 1 }} />
                            <Skeleton width="60%" />
                            <Skeleton width="40%" />
                        </Grid>
                    ))
                ) : projects.length === 0 ? (
                    <Grid size={{ xs: 12 }}>
                        <Box
                            sx={{
                                textAlign: 'center',
                                py: 8,
                                bgcolor: 'background.paper',
                                borderRadius: 4,
                                border: '1px dashed',
                                borderColor: 'divider'
                            }}
                        >
                            <FolderIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No projects found
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Create your first project to get started
                            </Typography>
                            <CustomButton component={Link} to="/create" variant="outlined">
                                Create Project
                            </CustomButton>
                        </Box>
                    </Grid>
                ) : (
                    projects.map((project) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={project._id}>
                            <CardWrapper
                                title={project.projectName}
                                action={
                                    <IconButton onClick={(e) => handleMenuOpen(e, project)}>
                                        <MoreVertIcon />
                                    </IconButton>
                                }
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: (t) => t.palette.mode === 'dark'
                                            ? '0 8px 24px rgba(0,0,0,0.5)'
                                            : '0 8px 24px rgba(0,0,0,0.1)',
                                        cursor: 'pointer'
                                    }
                                }}
                                onClick={(e) => {
                                    if (e.target.closest('button') || e.target.closest('a')) return;
                                    window.location.href = `/project/${project._id}`;
                                }}
                                footer={
                                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, width: '100%' }}>
                                        <CustomButton
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            color="error"
                                            startIcon={<DeleteIcon />}
                                            onClick={() => handleDelete(project._id)}
                                        >
                                            Delete
                                        </CustomButton>
                                        <CustomButton
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            startIcon={<EditIcon />}
                                            component={Link}
                                            to={`/project/${project._id}/edit`}
                                        >
                                            Edit
                                        </CustomButton>
                                        <CustomButton
                                            fullWidth
                                            variant="contained"
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            onClick={() => handleDownload(project)}
                                        >
                                            Download
                                        </CustomButton>
                                    </Box>
                                }
                            >

                                <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                                    <Typography variant="caption" sx={{ bgcolor: 'action.selected', px: 1, py: 0.5, borderRadius: 1, textTransform: 'capitalize' }}>
                                        {project.framework || 'Express'}
                                    </Typography>
                                    <Typography variant="caption" sx={{ bgcolor: 'action.selected', px: 1, py: 0.5, borderRadius: 1, textTransform: 'capitalize' }}>
                                        {project.database?.type || 'MongoDB'}
                                    </Typography>
                                    <Typography variant="caption" sx={{ bgcolor: 'action.selected', px: 1, py: 0.5, borderRadius: 1 }}>
                                        {project.models?.length || 0} Models
                                    </Typography>
                                </Box>
                            </CardWrapper>
                        </Grid>
                    ))
                )}
            </Grid>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>Delete Project</MenuItem>
            </Menu>
        </Box>
    );
}
