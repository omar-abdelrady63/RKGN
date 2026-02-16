import { Box, FormControl, InputLabel, Select, MenuItem, Typography, Alert } from '@mui/material';

export default function DatabaseStep({ formData, setFormData }) {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>Database Configuration</Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Database Type</InputLabel>
                <Select
                    value={formData.database.type}
                    label="Database Type"
                    onChange={(e) => setFormData({ ...formData, database: { ...formData.database, type: e.target.value } })}
                >
                    <MenuItem value="mongodb">MongoDB</MenuItem>
                    <MenuItem value="postgresql">PostgreSQL</MenuItem>
                    <MenuItem value="mysql">MySQL</MenuItem>
                </Select>
            </FormControl>
        </Box>
    );
}
