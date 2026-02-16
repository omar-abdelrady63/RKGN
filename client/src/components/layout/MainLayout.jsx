import { useState, useMemo, useEffect, createContext, useContext } from 'react';
import { ThemeProvider, CssBaseline, Box, AppBar, Toolbar, Typography, IconButton, Button, Container, useMediaQuery, Avatar, Menu, MenuItem, Tooltip } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { getDesignTokens } from '../../theme/theme';
import AuthContext from '../../context/AuthContext';

export const ColorModeContext = createContext({ toggleColorMode: () => { } });

export default function MainLayout() {
    const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'dark');
    const { isAuthenticated, user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [anchorElUser, setAnchorElUser] = useState(null);

    const handleOpenUserMenu = (event) => {
        setAnchorElUser(event.currentTarget);
    };

    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleLogout = () => {
        handleCloseUserMenu();
        logout();
        navigate('/login');
    };

    const colorMode = useMemo(
        () => ({
            toggleColorMode: () => {
                setMode((prevMode) => {
                    const newMode = prevMode === 'light' ? 'dark' : 'light';
                    localStorage.setItem('themeMode', newMode);
                    return newMode;
                });
            },
        }),
        [],
    );

    const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

    return (
        <ColorModeContext.Provider value={colorMode}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                    color: 'text.primary',
                    backgroundImage: mode === 'dark' ? 'radial-gradient(circle at 50% 50%, #1a202c 0%, #000000 100%)' : 'none',
                    backgroundAttachment: 'fixed' // Ensure gradient stays fixed on scroll
                }}>
                    <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(10px)', borderBottom: '1px solid', borderColor: 'divider' }}>
                        <Toolbar>
                            <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 700 }}>
                                RKGN
                            </Typography>

                            <IconButton sx={{ ml: 1 }} onClick={colorMode.toggleColorMode} color="inherit">
                                {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
                            </IconButton>

                            {isAuthenticated ? (
                                <>
                                    <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
                                    <Button color="inherit" component={Link} to="/create">New Project</Button>
                                    <Box sx={{ flexGrow: 0, ml: 2 }}>
                                        <Tooltip title="Open settings">
                                            <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                                                <Avatar alt={user?.username} src={user?.avatar} />
                                            </IconButton>
                                        </Tooltip>
                                        <Menu
                                            sx={{ mt: '45px' }}
                                            id="menu-appbar"
                                            anchorEl={anchorElUser}
                                            anchorOrigin={{
                                                vertical: 'top',
                                                horizontal: 'right',
                                            }}
                                            keepMounted
                                            transformOrigin={{
                                                vertical: 'top',
                                                horizontal: 'right',
                                            }}
                                            open={Boolean(anchorElUser)}
                                            onClose={handleCloseUserMenu}
                                        >
                                            <MenuItem component={Link} to="/profile" onClick={handleCloseUserMenu}>
                                                <Typography textAlign="center">Profile</Typography>
                                            </MenuItem>
                                            <MenuItem component={Link} to="/settings" onClick={handleCloseUserMenu}>
                                                <Typography textAlign="center">Settings</Typography>
                                            </MenuItem>
                                            <MenuItem onClick={handleLogout}>
                                                <Typography textAlign="center">Logout</Typography>
                                            </MenuItem>
                                        </Menu>
                                    </Box>
                                </>
                            ) : (
                                <>
                                    <Button color="inherit" component={Link} to="/login">Login</Button>
                                    <Button color="inherit" component={Link} to="/signup">Signup</Button>
                                </>
                            )}
                        </Toolbar>
                    </AppBar>

                    <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
                        <Outlet />
                    </Container>

                    <Box component="footer" sx={{ py: 3, px: 2, mt: 'auto', backgroundColor: (t) => t.palette.mode === 'light' ? t.palette.grey[200] : t.palette.grey[900] }}>
                        <Container maxWidth="sm">
                            <Typography variant="body2" color="text.secondary" align="center">
                                {'© '}
                                {new Date().getFullYear()}
                                {' RKGN. All rights reserved.'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" align="center">
                                {'Created by '}
                                <a href="https://github.com/omar-abdelrady63" target="_blank" rel="noopener noreferrer" style={{
                                    color: theme.palette.text.primary,
                                    textDecoration: 'none',
                                }}>
                                    Omar Abdelrady
                                </a>
                            </Typography>
                        </Container>
                    </Box>
                </Box>
            </ThemeProvider>
        </ColorModeContext.Provider>
    );
}
