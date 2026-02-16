import { useState, useEffect } from 'react';
import { Box, Paper, Typography, FormControlLabel, Switch, Divider, Button, Alert } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

export default function Settings() {
    const [autoSave, setAutoSave] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const storedAutoSave = localStorage.getItem('editorAutoSave');
        if (storedAutoSave !== null) {
            setAutoSave(storedAutoSave === 'true');
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem('editorAutoSave', autoSave);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
            <Paper sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom fontWeight="bold">
                    Settings
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Editor Preferences
                    </Typography>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={autoSave}
                                onChange={(e) => setAutoSave(e.target.checked)}
                                color="primary"
                            />
                        }
                        label="Enable Auto-Save for Project Editor"
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        When enabled, changes in the file editor will be automatically saved to your local project state.
                        When disabled, you must manually click "Save" to apply changes.
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                    <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                    >
                        Save Settings
                    </Button>
                </Box>

                {saved && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                        Settings saved successfully!
                    </Alert>
                )}
            </Paper>
        </Box>
    );
}
