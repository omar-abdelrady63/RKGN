import { Box, Button, TextField, Select, MenuItem, Checkbox, FormControlLabel, IconButton, Typography, Paper, Grid, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

export default function ModelsStep({ formData, setFormData }) {
    const handleModelNameChange = (index, value) => {
        setFormData(prevData => {
            const newModels = [...prevData.models];
            newModels[index] = { ...newModels[index], name: value };
            return { ...prevData, models: newModels };
        });
    };

    const addModel = () => {
        setFormData(prevData => ({
            ...prevData,
            models: [...prevData.models, { name: 'NewModel', fields: [] }]
        }));
    };

    const removeModel = (index) => {
        setFormData(prevData => {
            const newModels = prevData.models.filter((_, i) => i !== index);
            return { ...prevData, models: newModels };
        });
    };

    const addField = (modelIndex) => {
        setFormData(prevData => {
            const newModels = [...prevData.models];
            const updatedModel = { ...newModels[modelIndex] };
            updatedModel.fields = [...updatedModel.fields, { name: '', type: 'String', required: false }];
            newModels[modelIndex] = updatedModel;
            return { ...prevData, models: newModels };
        });
    };

    const removeField = (modelIndex, fieldIndex) => {
        setFormData(prevData => {
            const newModels = [...prevData.models];
            const updatedModel = { ...newModels[modelIndex] };
            updatedModel.fields = updatedModel.fields.filter((_, i) => i !== fieldIndex);
            newModels[modelIndex] = updatedModel;
            return { ...prevData, models: newModels };
        });
    };

    const handleFieldChange = (modelIndex, fieldIndex, key, value) => {
        setFormData(prevData => {
            const newModels = [...prevData.models];
            const updatedModel = { ...newModels[modelIndex] };
            const updatedFields = [...updatedModel.fields];
            updatedFields[fieldIndex] = { ...updatedFields[fieldIndex], [key]: value };
            updatedModel.fields = updatedFields;
            newModels[modelIndex] = updatedModel;
            return { ...prevData, models: newModels };
        });
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Data Models</Typography>
                <Button startIcon={<AddCircleOutlineIcon />} variant="contained" size="small" onClick={addModel}>
                    Add Model
                </Button>
            </Box>

            {formData.models.map((model, mIndex) => (
                <Paper key={mIndex} sx={{ p: 3, mb: 3, position: 'relative', border: '1px solid', borderColor: 'divider' }} elevation={0}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <TextField
                            label="Model Name"
                            size="small"
                            value={model.name}
                            onChange={(e) => handleModelNameChange(mIndex, e.target.value)}
                            sx={{ mr: 2, flexGrow: 1 }}
                        />
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={model.crud || false}
                                    onChange={(e) => {
                                        setFormData(prevData => {
                                            const newModels = [...prevData.models];
                                            newModels[mIndex].crud = e.target.checked;
                                            return { ...prevData, models: newModels };
                                        });
                                    }}
                                    size="small"
                                />
                            }
                            label={<Typography variant="body2">Generate CRUD</Typography>}
                            sx={{ mr: 2 }}
                        />
                        <Tooltip title="Delete Model">
                            <IconButton color="error" onClick={() => removeModel(mIndex)}>
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Fields ({model.fields.length})</Typography>

                    {model.fields.map((field, fIndex) => (
                        <Grid container spacing={2} key={fIndex} sx={{ mb: 1, alignItems: 'center' }}>
                            <Grid size={{ xs: 3 }}>
                                <TextField
                                    label="Field Name"
                                    size="small"
                                    fullWidth
                                    value={field.name}
                                    onChange={(e) => handleFieldChange(mIndex, fIndex, 'name', e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 2 }}>
                                <Select
                                    size="small"
                                    fullWidth
                                    value={field.type}
                                    onChange={(e) => handleFieldChange(mIndex, fIndex, 'type', e.target.value)}
                                >
                                    <MenuItem value="String">String</MenuItem>
                                    <MenuItem value="Number">Number</MenuItem>
                                    <MenuItem value="Boolean">Boolean</MenuItem>
                                    <MenuItem value="Date">Date</MenuItem>
                                </Select>
                            </Grid>
                            <Grid size={{ xs: 2 }}>
                                <TextField
                                    label="Default"
                                    size="small"
                                    fullWidth
                                    value={field.default || ''}
                                    onChange={(e) => handleFieldChange(mIndex, fIndex, 'default', e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 4 }} sx={{ display: 'flex', alignItems: 'center' }}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={field.required || false}
                                            onChange={(e) => handleFieldChange(mIndex, fIndex, 'required', e.target.checked)}
                                            size="small"
                                        />
                                    }
                                    label={<Typography variant="body2" sx={{ fontSize: '0.75rem' }}>Req</Typography>}
                                    sx={{ mr: 1 }}
                                />
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={field.unique || false}
                                            onChange={(e) => handleFieldChange(mIndex, fIndex, 'unique', e.target.checked)}
                                            size="small"
                                        />
                                    }
                                    label={<Typography variant="body2" sx={{ fontSize: '0.75rem' }}>Unq</Typography>}
                                />
                            </Grid>
                            <Grid size={{ xs: 1 }} sx={{ textAlign: 'right' }}>
                                <IconButton size="small" onClick={() => removeField(mIndex, fIndex)} color="default">
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Grid>
                        </Grid>
                    ))}

                    <Button startIcon={<AddCircleOutlineIcon />} size="small" onClick={() => addField(mIndex)} sx={{ mt: 1 }}>
                        Add Field
                    </Button>
                </Paper>
            ))}

            {formData.models.length === 0 && (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                    No models defined. Click "Add Model" to start.
                </Typography>
            )}
        </Box>
    );
}
