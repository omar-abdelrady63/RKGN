import { Box, Typography, Paper, List, ListItem, ListItemText, Divider, Grid } from '@mui/material';

export default function ReviewStep({ formData }) {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>Review Configuration</Typography>

            <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="subtitle1" fontWeight="600">Project Details</Typography>
                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">Name</Typography>
                        <Typography variant="body1">{formData.projectName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">Database</Typography>
                        <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>{formData.database.type}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <Typography variant="body2" color="text.secondary">Description</Typography>
                        <Typography variant="body1">{formData.description || 'No description provided.'}</Typography>
                    </Grid>
                </Grid>
            </Paper>

            <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 1 }}>Data Models ({formData.models.length})</Typography>
            {formData.models.map((model, index) => (
                <Paper key={index} variant="outlined" sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle2" color="primary">{model.name}</Typography>
                    <List dense disablePadding>
                        {model.fields.map((field, fIndex) => (
                            <ListItem key={fIndex} sx={{ px: 0 }}>
                                <ListItemText
                                    primary={field.name}
                                    secondary={`${field.type}${field.required ? ' (Required)' : ''}`}
                                />
                            </ListItem>
                        ))}
                        {model.fields.length === 0 && (
                            <ListItem sx={{ px: 0 }}><ListItemText secondary="No fields defined" /></ListItem>
                        )}
                    </List>
                </Paper>
            ))}
        </Box>
    );
}
