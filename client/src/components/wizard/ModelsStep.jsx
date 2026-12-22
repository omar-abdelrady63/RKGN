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
import { Trash2, Plus } from 'lucide-react';
import { MODEL_PRESETS } from '../../data/stacks';
import { FONT_MONO } from '../../theme/tokens';

const FIELD_TYPES = ['String', 'Number', 'Boolean', 'Date', 'Array', 'Object'];

export default function ModelsStep({ formData, setFormData }) {
  const theme = useTheme();
  const t = theme.palette.rkgn;

  const handleModelNameChange = (index, value) => {
    setFormData((prev) => {
      const models = [...prev.models];
      models[index] = { ...models[index], name: value };
      return { ...prev, models };
    });
  };

  const handleModelCrudToggle = (index, checked) => {
    setFormData((prev) => {
      const models = [...prev.models];
      models[index] = { ...models[index], crud: checked };
      return { ...prev, models };
    });
  };

  const addModel = () => {
    setFormData((prev) => ({
      ...prev,
      models: [...prev.models, { name: 'NewModel', crud: true, fields: [] }],
    }));
  };

  const addPresetModel = (preset) => {
    setFormData((prev) => ({
      ...prev,
      models: [
        ...prev.models,
        {
          name: preset.name,
          crud: preset.crud,
          fields: preset.fields.map((f) => ({ ...f })),
        },
      ],
    }));
  };

  const removeModel = (index) => {
    setFormData((prev) => ({
      ...prev,
      models: prev.models.filter((_, i) => i !== index),
    }));
  };

  const addField = (modelIndex) => {
    setFormData((prev) => {
      const models = [...prev.models];
      models[modelIndex] = {
        ...models[modelIndex],
        fields: [
          ...models[modelIndex].fields,
          { name: '', type: 'String', required: false, unique: false, default: '' },
        ],
      };
      return { ...prev, models };
    });
  };

  const removeField = (modelIndex, fieldIndex) => {
    setFormData((prev) => {
      const models = [...prev.models];
      models[modelIndex] = {
        ...models[modelIndex],
        fields: models[modelIndex].fields.filter((_, i) => i !== fieldIndex),
      };
      return { ...prev, models };
    });
  };

  const handleFieldChange = (modelIndex, fieldIndex, key, value) => {
    setFormData((prev) => {
      const models = [...prev.models];
      const fields = [...models[modelIndex].fields];
      fields[fieldIndex] = { ...fields[fieldIndex], [key]: value };
      models[modelIndex] = { ...models[modelIndex], fields };
      return { ...prev, models };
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
          <Typography variant="h6" sx={{ fontWeight: 600, color: t.textPrimary, mb: 0.25 }}>
            Data models
          </Typography>
          <Typography sx={{ fontSize: '0.84rem', color: t.textSecondary }}>
            Define entities and fields, or insert a starter preset.
          </Typography>
        </Box>
        <Button startIcon={<Plus size={14} strokeWidth={2} />} variant="contained" size="small" onClick={addModel}>
          Add model
        </Button>
      </Box>

      {/* Preset Strip */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          mb: 2.5,
          p: 1.5,
          backgroundColor: t.bgCanvas,
          border: `1px solid ${t.borderSubtle}`,
        }}
      >
        <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.68rem', color: t.textMuted, mr: 0.5 }}>
          PRESETS:
        </Typography>
        {MODEL_PRESETS.map((preset) => (
          <Button
            key={preset.name}
            size="small"
            variant="outlined"
            startIcon={<Plus size={12} strokeWidth={2} />}
            onClick={() => addPresetModel(preset)}
            sx={{ minHeight: 28, py: 0.2, px: 1.1, fontSize: '0.72rem', fontFamily: FONT_MONO }}
          >
            {preset.name}
          </Button>
        ))}
      </Box>

      {formData.models.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 5.5,
            px: 3,
            border: `1px dashed ${t.borderDefault}`,
            backgroundColor: t.bgBase,
          }}
        >
          <Typography sx={{ fontSize: '0.92rem', fontWeight: 600, color: t.textPrimary, mb: 0.5 }}>
            No models defined yet
          </Typography>
          <Typography sx={{ fontSize: '0.82rem', color: t.textSecondary, mb: 2 }}>
            Add a model above or continue to generate a clean starter layout.
          </Typography>
          <Button size="small" variant="outlined" startIcon={<Plus size={13} />} onClick={addModel}>
            Add first model
          </Button>
        </Box>
      ) : (
        <Stack spacing={2}>
          {formData.models.map((model, mIndex) => (
            <Box
              key={mIndex}
              sx={{
                border: `1px solid ${t.borderDefault}`,
                backgroundColor: t.bgBase,
              }}
            >
              {/* Model Header */}
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  borderBottom: `1px solid ${t.borderDefault}`,
                  backgroundColor: t.bgCanvas,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <TextField
                  size="small"
                  label="Model name"
                  value={model.name}
                  onChange={(e) => handleModelNameChange(mIndex, e.target.value)}
                  sx={{ width: { xs: '100%', sm: 210 }, '& input': { fontFamily: FONT_MONO, fontSize: '0.82rem' } }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={Boolean(model.crud)}
                        onChange={(e) => handleModelCrudToggle(mIndex, e.target.checked)}
                      />
                    }
                    label={
                      <Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem', color: model.crud ? t.positive : t.textMuted }}>
                        {model.crud ? 'CRUD ON' : 'SCHEMA ONLY'}
                      </Typography>
                    }
                  />
                  <Tooltip title="Remove model">
                    <IconButton
                      size="small"
                      aria-label={`Remove ${model.name || 'model'}`}
                      onClick={() => removeModel(mIndex)}
                      sx={{ '&:hover': { color: t.danger, backgroundColor: t.dangerSubtle } }}
                    >
                      <Trash2 size={15} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              {/* Fields */}
              <Box sx={{ p: 2 }}>
                {model.fields.length === 0 ? (
                  <Typography sx={{ fontSize: '0.8rem', color: t.textMuted, mb: 1.5 }}>
                    No fields yet. Add fields to generate schema properties and validation rules.
                  </Typography>
                ) : (
                  <Stack spacing={1.25} sx={{ mb: 2 }}>
                    {model.fields.map((field, fIndex) => (
                      <Box
                        key={fIndex}
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr',
                            md: 'minmax(0, 1.3fr) 120px minmax(0, 1fr) auto auto 36px',
                          },
                          alignItems: 'center',
                          gap: 1,
                          pb: { xs: 1.5, md: 0 },
                          borderBottom: {
                            xs: fIndex < model.fields.length - 1 ? `1px solid ${t.borderSubtle}` : 'none',
                            md: 'none',
                          },
                        }}
                      >
                        <TextField
                          size="small"
                          placeholder="fieldName"
                          label="Field"
                          value={field.name}
                          onChange={(e) => handleFieldChange(mIndex, fIndex, 'name', e.target.value)}
                          sx={{ '& input': { fontFamily: FONT_MONO, fontSize: '0.8rem' } }}
                        />
                        <Select
                          size="small"
                          aria-label="Field type"
                          value={field.type || 'String'}
                          onChange={(e) => handleFieldChange(mIndex, fIndex, 'type', e.target.value)}
                          sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem' }}
                        >
                          {FIELD_TYPES.map((type) => (
                            <MenuItem key={type} value={type} sx={{ fontFamily: FONT_MONO, fontSize: '0.8rem' }}>
                              {type}
                            </MenuItem>
                          ))}
                        </Select>
                        <TextField
                          size="small"
                          placeholder="Default"
                          label="Default"
                          value={field.default || ''}
                          onChange={(e) => handleFieldChange(mIndex, fIndex, 'default', e.target.value)}
                          sx={{ '& input': { fontFamily: FONT_MONO, fontSize: '0.8rem' } }}
                        />
                        <FormControlLabel
                          control={
                            <Checkbox
                              size="small"
                              checked={Boolean(field.required)}
                              onChange={(e) => handleFieldChange(mIndex, fIndex, 'required', e.target.checked)}
                            />
                          }
                          label={<Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem' }}>req</Typography>}
                          sx={{ mr: 0 }}
                        />
                        <FormControlLabel
                          control={
                            <Checkbox
                              size="small"
                              checked={Boolean(field.unique)}
                              onChange={(e) => handleFieldChange(mIndex, fIndex, 'unique', e.target.checked)}
                            />
                          }
                          label={<Typography sx={{ fontFamily: FONT_MONO, fontSize: '0.7rem' }}>uniq</Typography>}
                          sx={{ mr: 0 }}
                        />
                        <IconButton
                          size="small"
                          aria-label={`Delete field ${field.name || fIndex + 1}`}
                          onClick={() => removeField(mIndex, fIndex)}
                          sx={{ '&:hover': { color: t.danger, backgroundColor: t.dangerSubtle } }}
                        >
                          <Trash2 size={14} strokeWidth={1.6} />
                        </IconButton>
                      </Box>
                    ))}
                  </Stack>
                )}

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Plus size={13} strokeWidth={1.8} />}
                  onClick={() => addField(mIndex)}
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
