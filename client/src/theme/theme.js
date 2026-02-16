import { createTheme } from '@mui/material/styles';

export const getDesignTokens = (mode) => ({
    palette: {
        mode,
        ...(mode === 'dark'
            ? {
                primary: {
                    main: '#0575E6', // Blue from Landing Page
                },
                secondary: {
                    main: '#00f260', // Green from Landing Page
                },
                background: {
                    default: '#050505', // Deep black
                    paper: 'rgba(255, 255, 255, 0.03)', // Glass effect
                },
                text: {
                    primary: '#ffffff',
                    secondary: 'rgba(255, 255, 255, 0.7)',
                },
            }
            : {
                // Keep light mode as is for now, or could adjust later
                primary: {
                    main: '#1976d2',
                },
                secondary: {
                    main: '#9c27b0',
                },
                background: {
                    default: '#f4f6f8',
                    paper: '#ffffff',
                },
                text: {
                    primary: '#1c2025',
                    secondary: 'rgba(0, 0, 0, 0.6)',
                },
            }),
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontWeight: 800,
        },
        h2: {
            fontWeight: 700,
        },
        h3: {
            fontWeight: 700,
        },
        h4: {
            fontWeight: 600,
        },
        h5: {
            fontWeight: 600,
        },
        h6: {
            fontWeight: 600,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 30, // Pill shape like Landing Page
                    padding: '8px 24px',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0 0 15px rgba(5, 117, 230, 0.3)',
                    },
                },
                containedPrimary: {
                    background: mode === 'dark'
                        ? 'linear-gradient(90deg, #00f260 0%, #0575E6 100%)' // Gradient from Landing Page
                        : 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                    color: mode === 'dark' ? '#ffffff' : '#fff',
                },
                outlined: {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : undefined,
                    color: mode === 'dark' ? '#fff' : undefined,
                    '&:hover': {
                        borderColor: '#fff',
                        background: 'rgba(255,255,255,0.05)'
                    }
                }
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    background: mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#fff',
                    backdropFilter: mode === 'dark' ? 'blur(16px)' : 'none',
                    border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                    boxShadow: mode === 'dark'
                        ? '0 4px 30px rgba(0, 0, 0, 0.1)'
                        : '0px 4px 20px rgba(0, 0, 0, 0.05)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    backgroundImage: 'none',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#fff',
                    backdropFilter: mode === 'dark' ? 'blur(16px)' : 'none',
                    border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                    color: mode === 'dark' ? '#fff' : 'inherit',
                }
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    background: mode === 'dark' ? 'rgba(0,0,0,0.5)' : '#fff',
                    backdropFilter: 'blur(20px)',
                    borderBottom: mode === 'dark' ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    boxShadow: 'none',
                    color: mode === 'dark' ? '#fff' : '#000',
                }
            }
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    background: mode === 'dark' ? '#050505' : '#fff',
                    borderRight: mode === 'dark' ? '1px solid rgba(255,255,255,0.05)' : '1px solid #e0e0e0',
                }
            }
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    background: mode === 'dark' ? 'rgba(10, 20, 30, 0.9)' : '#fff',
                    backdropFilter: 'blur(10px)',
                    border: mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                }
            }
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 12,
                        backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent',
                        '& fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.23)',
                        },
                        '&:hover fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.87)',
                        },
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
                outlined: {
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : undefined,
                }
            }
        }
    },
});
