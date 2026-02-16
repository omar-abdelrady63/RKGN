import { TextField, Box, Typography } from '@mui/material';

export default function ProjectDetailsStep({ formData, setFormData }) {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>Project Basics</Typography>
            <TextField
                fullWidth
                label="Project Name"
                value={formData.projectName}
                onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                    setFormData({ ...formData, projectName: name, projectSlug: slug });
                }}
                sx={{ mb: 3 }}
                required
            />
            <TextField
                fullWidth
                label="Description"
                value={formData.description}
                multiline
                rows={4}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />

        </Box>
    );
}
