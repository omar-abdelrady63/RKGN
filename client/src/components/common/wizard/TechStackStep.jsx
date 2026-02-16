import React from 'react';
import { Box, Typography, TextField, MenuItem } from '@mui/material';

export default function TechStackStep({ formData, setFormData }) {
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'language') {
            let newFramework = 'express';
            if (value === 'python') newFramework = 'django';
            if (value === 'java') newFramework = 'spring_boot';
            if (value === 'typescript') newFramework = 'nest';

            setFormData({
                ...formData,
                language: value,
                framework: newFramework,
                useDRF: false
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>Select Tech Stack</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                    select
                    label="Language"
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                    fullWidth
                >
                    <MenuItem value="javascript">JavaScript</MenuItem>
                    <MenuItem value="typescript">TypeScript</MenuItem>
                    <MenuItem value="python">Python</MenuItem>
                    <MenuItem value="java">Java</MenuItem>
                </TextField>

                <TextField
                    select
                    label="Framework"
                    name="framework"
                    value={formData.framework}
                    onChange={handleChange}
                    fullWidth
                    disabled={true}
                    helperText="Framework is automatically selected based on language."
                >
                    <MenuItem value="express">Express</MenuItem>
                    <MenuItem value="nest">Nest.js</MenuItem>
                    <MenuItem value="django">Django</MenuItem>
                    <MenuItem value="spring_boot">Spring Boot</MenuItem>
                </TextField>

                {formData.framework === 'django' && (
                    <Box sx={{ mt: 1 }}>
                        <Typography component="label" sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                name="useDRF"
                                checked={formData.useDRF}
                                onChange={(e) => setFormData({ ...formData, useDRF: e.target.checked })}
                                style={{ marginRight: '8px' }}
                            />
                            Include Django Rest Framework (DRF)
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
