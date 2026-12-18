import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  IconButton,
  Typography,
  Switch,
  Tooltip,
  Stack,
  useTheme,
} from '@mui/material';
import { Trash2, Plus, Database } from 'lucide-react';
import { MODEL_PRESETS } from '../../data/stacks';
import { FONT_MONO } from '../../theme/tokens';

export default function ModelsStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleModelNameChange = (index, value) => {
    setFormData((prevData) => {
      const newModels = [...prevData.models];
      newModels[index] = { ...newModels[index], name: value };
      return { ...prevData, models: newModels };
    });
  };

  const handleModelCrudToggle = (index, checked) => {
    setFormData((prevData) => {
      const newModels = [...prevData.models];
      newModels[index] = { ...newModels[index], crud: checked };
      return { ...prevData, models: newModels };
    });
  };

  const addModel = () => {
    setFormData((prevData) => ({
      ...prevData,
      models: [...prevData.models, { name: 'NewModel', crud: true, fields: [] }],
    }));
  };

  const addPresetModel = (preset) => {
    setFormData((prevData) => ({
      ...prevData,
      models: [
        ...prevData.models,
        {
          name: preset.name,
          crud: preset.crud,
          fields: preset.fields.map((f) => ({ ...f })),
        },
      ],
    }));
  };

  const removeModel = (index) => {
    setFormData((prevData) => ({
      ...prevData,
      models: prevData.models.filter((_, i) => i !== index),
    }));
  };

  const addField = (modelIndex) => {
    setFormData((prevData) => {
      const newModels = [...prevData.models];
      const updatedModel = { ...newModels[modelIndex] };
      updatedModel.fields = [
        ...updatedModel.fields,
        { name: '', type: 'String', required: false, unique: false, default: '' },
      ];
      newModels[modelIndex] = updatedModel;
      return { ...prevData, models: newModels };
    });
  };

  const removeField = (modelIndex, fieldIndex) => {
    setFormData((prevData) => {
      const newModels = [...prevData.models];
      const updatedModel = { ...newModels[modelIndex] };
      updatedModel.fields = updatedModel.fields.filter((_, i) => i !== fieldIndex);
      newModels[modelIndex] = updatedModel;
      return { ...prevData, models: newModels };
    });
  };

  const handleFieldChange = (modelIndex, fieldIndex, key, value) => {
    setFormData((prevData) => {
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
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.25 }}>
            Data models
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
            Define entities and fields, or start from a common schema template.
          </Typography>
        </Box>
        <Button
          startIcon={<Plus size={15} strokeWidth={1.75} />}
          variant="contained"
          size="small"
          onClick={addModel}
        >
          Add model
        </Button>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          mb: 3,
          p: 1.5,
          borderRadius: '8px',
          backgroundColor: t.bgCanvas,
          border: `1px solid ${t.borderSubtle}`,
        }}
      >
        <Typography sx={{ fontSize: '0.78rem', color: t.textMuted, mr: 0.5 }}>
          Quick templates:
        </Typography>
        {MODEL_PRESETS.map((preset) => (
          <Button
            key={preset.name}
            size="small"
            variant="outlined"
            startIcon={<Plus size={13} strokeWidth={1.75} />}
            onClick={() => addPresetModel(preset)}
            sx={{
              minHeight: 28,
              py: 0.25,
              px: 1.25,
              fontSize: '0.78rem',
              fontFamily: FONT_MONO,
            }}
          >
            {preset.name}
          </Button>
        ))}
      </Box>

      {formData.models.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            px: 3,
            borderRadius: '10px',
            border: `1px dashed ${t.borderDefault}`,
            backgroundColor: t.bgCanvas,
          }}
        >
          <Box sx={{ display: 'inline-flex', color: t.textMuted, mb: 1.5 }}>
            <Database size={22} strokeWidth={1.5} />
          </Box>
          <Typography sx={{ fontSize: '0.9375rem', fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
            No data models yet
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary, mb: 2.5 }}>
            Add a blank model or pick a template above. You can also skip this step to generate a minimal starter.
          </Typography>
          <Button variant="outlined" size="small" startIcon={<Plus size={15} />} onClick={addModel}>
            Add first model
          </Button>
        </Box>
      ) : (
        <Stack spacing={2.5}>
          {formData.models.map((model, mIndex) => (
            <Box
              key={mIndex}
              sx={{
                borderRadius: '10px',
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgCanvas,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${t.borderSubtle}`,
                  backgroundColor: t.bgRaised,
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'stretch', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <TextField
                  label="Model name"
                  size="small"
                  value={model.name}
                  onChange={(e) => handleModelNameChange(mIndex, e.target.value)}
                  sx={{ flexGrow: 1, maxWidth: { sm: 280 } }}
                  inputProps={{ style: { fontFamily: FONT_MONO, fontSize: '0.875rem' } }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={Boolean(model.crud)}
                        onChange={(e) => handleModelCrudToggle(mIndex, e.target.checked)}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: '0.8125rem', color: t.textPrimary }}>
                        Generate CRUD
                      </Typography>
                    }
                    sx={{ mr: 0 }}
                  />
                  <Tooltip title="Delete model">
                    <IconButton
                      size="small"
                      aria-label="Delete model"
                      onClick={() => removeModel(mIndex)}
                      sx={{ color: t.textMuted, '&:hover': { color: t.danger, bgcolor: t.dangerSubtle } }}
                    >
                      <Trash2 size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Box sx={{ p: 2 }}>
                <Typography
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.72rem',
                    color: t.textMuted,
                    mb: 1.5,
                  }}
                >
                  Fields ({model.fields.length})
                </Typography>

                <Stack spacing={1.25}>
                  {model.fields.map((field, fIndex) => (
                    <Box
                      key={fIndex}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: '1fr',
                          sm: 'minmax(120px, 1.4fr) minmax(105px, 1fr) minmax(100px, 1fr) auto auto',
                        },
                        gap: 1.25,
                        alignItems: 'center',
                        p: { xs: 1.25, sm: 0 },
                        borderRadius: { xs: '8px', sm: 0 },
                        border: { xs: `1px solid ${t.borderSubtle}`, sm: 'none' },
                      }}
                    >
                      <TextField
                        label="Field name"
                        size="small"
                        fullWidth
                        value={field.name}
                        onChange={(e) => handleFieldChange(mIndex, fIndex, 'name', e.target.value)}
                        inputProps={{ style: { fontFamily: FONT_MONO, fontSize: '0.82rem' } }}
                      />
                      <Select
                        size="small"
                        fullWidth
                        value={field.type}
                        onChange={(e) => handleFieldChange(mIndex, fIndex, 'type', e.target.value)}
                        inputProps={{ 'aria-label': 'Field type' }}
                        sx={{ fontFamily: FONT_MONO, fontSize: '0.82rem', backgroundColor: t.bgRaised }}
                      >
                        <MenuItem value="String">String</MenuItem>
                        <MenuItem value="Number">Number</MenuItem>
                        <MenuItem value="Boolean">Boolean</MenuItem>
                        <MenuItem value="Date">Date</MenuItem>
                      </Select>
                      <TextField
                        label="Default"
                        size="small"
                        fullWidth
                        value={field.default || ''}
                        onChange={(e) => handleFieldChange(mIndex, fIndex, 'default', e.target.value)}
                        inputProps={{ style: { fontFamily: FONT_MONO, fontSize: '0.82rem' } }}
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Tooltip title="Required">
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(field.required)}
                                onChange={(e) => handleFieldChange(mIndex, fIndex, 'required', e.target.checked)}
                                inputProps={{ 'aria-label': 'Required field' }}
                                size="small"
                              />
                            }
                            label={<Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>Req</Typography>}
                            sx={{ mr: 0.5 }}
                          />
                        </Tooltip>
                        <Tooltip title="Unique">
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(field.unique)}
                                onChange={(e) => handleFieldChange(mIndex, fIndex, 'unique', e.target.checked)}
                                inputProps={{ 'aria-label': 'Unique field' }}
                                size="small"
                              />
                            }
                            label={<Typography sx={{ fontSize: '0.78rem', color: t.textSecondary }}>Unq</Typography>}
                            sx={{ mr: 0 }}
                          />
                        </Tooltip>
                      </Box>
                      <IconButton
                        size="small"
                        aria-label="Remove field"
                        onClick={() => removeField(mIndex, fIndex)}
                        sx={{ justifySelf: { xs: 'end', sm: 'center' } }}
                      >
                        <Trash2 size={14} strokeWidth={1.6} />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>

                <Button
                  startIcon={<Plus size={14} strokeWidth={1.75} />}
                  size="small"
                  variant="text"
                  onClick={() => addField(mIndex)}
                  sx={{ mt: 1.5, color: t.accentText }}
                >
                  Add field
                </Button>
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
