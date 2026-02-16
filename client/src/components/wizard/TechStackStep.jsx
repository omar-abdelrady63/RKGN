import React from 'react';
import { Box, Typography, TextField, MenuItem } from '@mui/material';

export default function TechStackStep({ formData, setFormData }) {
    const handleLanguageChange = (e) => {
        const lang = e.target.value;
        let framework = 'express';
        if (lang === 'python') framework = 'django';
        if (lang === 'java') framework = 'spring_boot';
        if (lang === 'typescript') framework = 'nest';
        if (lang === 'typescript') framework = 'nest';
        if (lang === 'php') framework = 'laravel';
        if (lang === 'csharp') framework = 'aspnet';

        setFormData({
            ...formData,
            language: lang,
            framework: framework,
            useDRF: false
        });
    };

    const handleFrameworkChange = (e) => {
        setFormData({ ...formData, framework: e.target.value });
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>Select Tech Stack</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                    select
                    label="Language"
                    value={formData.language}
                    onChange={handleLanguageChange}
                    fullWidth
                >
                    <MenuItem value="javascript">JavaScript</MenuItem>
                    <MenuItem value="typescript">TypeScript</MenuItem>
                    <MenuItem value="python">Python</MenuItem>
                    <MenuItem value="java">Java</MenuItem>
                    <MenuItem value="java">Java</MenuItem>
                    <MenuItem value="php">PHP</MenuItem>
                    <MenuItem value="csharp">C#</MenuItem>
                </TextField>

                <TextField
                    select
                    label="Framework"
                    value={formData.framework}
                    onChange={handleFrameworkChange}
                    fullWidth
                    disabled={true}
                    helperText="Framework is automatically selected based on language."
                >
                    <MenuItem value="express">Express</MenuItem>
                    <MenuItem value="nest">Nest.js</MenuItem>
                    <MenuItem value="django">Django</MenuItem>
                    <MenuItem value="spring_boot">Spring Boot</MenuItem>
                    <MenuItem value="spring_boot">Spring Boot</MenuItem>
                    <MenuItem value="laravel">Laravel</MenuItem>
                    <MenuItem value="aspnet">ASP.NET Core</MenuItem>
                </TextField>

                {formData.framework === 'django' && (
                    <Box sx={{ mt: 1 }}>
                        <Typography component="label" sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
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
