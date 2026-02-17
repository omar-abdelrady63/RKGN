import { useState, useMemo, useEffect, createContext, useContext } from 'react';
import { ThemeProvider, CssBaseline, Box, AppBar, Toolbar, Typography, IconButton, Button, Container, useMediaQuery, Avatar, Menu, MenuItem, Tooltip, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import { getDesignTokens } from '../../theme/theme';
import AuthContext from '../../context/AuthContext';

export const ColorModeContext = createContext({ toggleColorMode: () => { } });

export default function MainLayout() {
    const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'dark');
    const { isAuthenticated, user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [anchorElUser, setAnchorElUser] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const handleOpenUserMenu = (event) => {
        setAnchorElUser(event.currentTarget);
    };

    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleLogout = () => {
        handleCloseUserMenu();
        setMobileOpen(false);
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

    const drawer = (
        <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
            <Typography variant="h6" sx={{ my: 2, fontWeight: 'bold' }}>
                RKGN
            </Typography>
            <Divider />
            <List>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/dashboard">
                        <ListItemIcon>
                            <DashboardIcon />
                        </ListItemIcon>
                        <ListItemText primary="Dashboard" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/create">
                        <ListItemIcon>
                            <AddIcon />
                        </ListItemIcon>
                        <ListItemText primary="New Project" />
                    </ListItemButton>
                </ListItem>
                <Divider />
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/profile">
                        <ListItemIcon>
                            <PersonIcon />
                        </ListItemIcon>
                        <ListItemText primary="Profile" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/settings">
                        <ListItemIcon>
                            <SettingsIcon />
                        </ListItemIcon>
                        <ListItemText primary="Settings" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton onClick={handleLogout}>
                        <ListItemIcon>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Logout" />
                    </ListItemButton>
                </ListItem>
            </List>
        </Box>
    );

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
                    backgroundAttachment: 'fixed'
                }}>
                    <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(10px)', borderBottom: '1px solid', borderColor: 'divider' }}>
                        <Toolbar>
                            {isAuthenticated && isMobile && (
                                <IconButton
                                    color="inherit"
                                    aria-label="open drawer"
                                    edge="start"
                                    onClick={handleDrawerToggle}
                                    sx={{ mr: 2 }}
                                >
                                    <MenuIcon />
                                </IconButton>
                            )}
                            <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 700 }}>
                                RKGN
                            </Typography>

                            <IconButton sx={{ ml: 1 }} onClick={colorMode.toggleColorMode} color="inherit">
                                {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
                            </IconButton>

                            {isAuthenticated ? (
                                <>
                                    {!isMobile && (
                                        <>
                                            <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
                                            <Button color="inherit" component={Link} to="/create">New Project</Button>
                                        </>
                                    )}
                                    {!isMobile && (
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
                                    )}
                                </>
                            ) : (
                                <>
                                    <Button color="inherit" component={Link} to="/login">Login</Button>
                                    <Button color="inherit" component={Link} to="/signup">Signup</Button>
                                </>
                            )}
                        </Toolbar>
                    </AppBar>

                    {isAuthenticated && (
                        <Drawer
                            variant="temporary"
                            open={mobileOpen}
                            onClose={handleDrawerToggle}
                            ModalProps={{
                                keepMounted: true, // Better open performance on mobile.
                            }}
                            sx={{
                                display: { xs: 'block', md: 'none' },
                                '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
                            }}
                        >
                            {drawer}
                        </Drawer>
                    )}

                    <Container component="main" sx={{ flexGrow: 1, py: { xs: 2, md: 4 }, px: { xs: 2, sm: 3 } }}>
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
                                <a href="https://new-portfolio-seven-blue.vercel.app/" target="_blank" rel="noopener noreferrer" style={{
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
