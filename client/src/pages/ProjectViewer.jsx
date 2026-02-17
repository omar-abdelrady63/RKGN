import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Grid,
    List,
    ListItemButton,
    ListItemText,
    ListItemIcon,
    Divider,
    CircularProgress,
    IconButton,
    Breadcrumbs,
    Link,
    Button,
    Collapse,
    Alert,
    Snackbar,
    Tooltip,
    TextField,
    InputAdornment,
    useMediaQuery,
    Drawer,
    useTheme
} from '@mui/material';
import {
    Folder as FolderIcon,
    InsertDriveFile as FileIcon,
    ArrowBack as ArrowBackIcon,
    Download as DownloadIcon,
    ExpandLess,
    ExpandMore,
    Code as CodeIcon,
    Save as SaveIcon,
    AutoAwesome as AutoAwesomeIcon,
    Send as SendIcon
} from '@mui/icons-material';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { getProject, getProjectPreview, aiEditCode } from '../services/api';
import Swal from 'sweetalert2';
import SEO from '../components/SEO';

const getLanguageFromFilename = (filename) => {
    if (!filename) return 'plaintext';
    const ext = filename.split('.').pop().toLowerCase();
    const map = {
        'js': 'javascript',
        'jsx': 'javascript',
        'ts': 'typescript',
        'tsx': 'typescript',
        'json': 'json',
        'html': 'html',
        'css': 'css',
        'scss': 'scss',
        'less': 'less',
        'md': 'markdown',
        'ejs': 'html',
        'py': 'python',
        'java': 'java',
        'c': 'c',
        'cpp': 'cpp',
        'h': 'cpp',
        'hpp': 'cpp',
        'cs': 'csharp',
        'go': 'go',
        'rs': 'rust',
        'php': 'php',
        'rb': 'ruby',
        'sql': 'sql',
        'yaml': 'yaml',
        'yml': 'yaml',
        'xml': 'xml',
        'sh': 'shell',
        'bash': 'shell',
        'zsh': 'shell',
        'dockerfile': 'dockerfile',
        'r': 'r',
        'swift': 'swift',
        'kt': 'kotlin',
        'dart': 'dart',
        'lua': 'lua'
    };
    return map[ext] || 'plaintext';
};

const buildFileTree = (files) => {
    const root = {};

    files.forEach(file => {
        const parts = file.path.split('/');
        let current = root;

        parts.forEach((part, index) => {
            const isLastPart = index === parts.length - 1;

            if (!current[part]) {
                current[part] = {
                    name: part,
                    path: isLastPart ? file.path : parts.slice(0, index + 1).join('/'),
                    type: isLastPart ? 'file' : 'folder',
                    children: {},
                    content: isLastPart ? file.content : null
                };
            }

            if (!isLastPart) {
                current = current[part].children;
            }
        });
    });

    return root;
};

const FileTreeItem = ({ item, onSelect, selectedPath }) => {
    const [open, setOpen] = useState(false);
    const hasChildren = Object.keys(item.children).length > 0;
    const isSelected = item.path === selectedPath;

    const handleClick = () => {
        if (item.type === 'folder') {
            setOpen(!open);
        } else {
            onSelect(item);
        }
    };

    return (
        <>
            <ListItemButton
                selected={isSelected}
                onClick={handleClick}
                sx={{
                    pl: item.type === 'folder' ? 2 : 4,
                    py: 0.5
                }}
            >
                <ListItemIcon sx={{ minWidth: 36 }}>
                    {item.type === 'folder' ? <FolderIcon color="primary" fontSize="small" /> : <FileIcon fontSize="small" />}
                </ListItemIcon>
                <ListItemText
                    primary={item.name}
                    primaryTypographyProps={{ variant: 'body2', noWrap: true, fontWeight: isSelected ? 'bold' : 'normal' }}
                />
                {item.type === 'folder' && (open ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />)}
            </ListItemButton>
            {hasChildren && (
                <Collapse in={open} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {Object.values(item.children).map((child) => (
                            <FileTreeItem key={child.name} item={child} onSelect={onSelect} selectedPath={selectedPath} />
                        ))}
                    </List>
                </Collapse>
            )}
        </>
    );
};

export default function ProjectViewer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [fileTree, setFileTree] = useState({});
    const [flatFiles, setFlatFiles] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const [editorContent, setEditorContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [autoSave, setAutoSave] = useState(false);
    const [unsavedChanges, setUnsavedChanges] = useState(false);
    const [validationErrors, setValidationErrors] = useState([]);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [aiInstruction, setAiInstruction] = useState('');
    const [isAiProcessing, setIsAiProcessing] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

    const editorRef = useRef(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        const storedAutoSave = localStorage.getItem('editorAutoSave');
        if (storedAutoSave !== null) {
            setAutoSave(storedAutoSave === 'true');
        }

        const fetchData = async () => {
            try {
                const [projectRes, filesRes] = await Promise.all([
                    getProject(id),
                    getProjectPreview(id)
                ]);

                setProject(projectRes.data);
                const tree = buildFileTree(filesRes.data);
                setFileTree(tree);

                const flat = {};
                filesRes.data.forEach(f => {
                    flat[f.path] = f;
                });
                setFlatFiles(flat);

                const firstFile = filesRes.data[0];
                if (firstFile) {
                    setSelectedFile(firstFile);
                    setEditorContent(firstFile.content);
                }

            } catch (err) {
                console.error(err);
                setError('Failed to load project data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchData();
        }
    }, [id]);

    const handleFileSelect = (fileItem) => {
        if (selectedFile) {
            setFlatFiles(prev => ({
                ...prev,
                [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent }
            }));
        }

        setSelectedFile(fileItem);
        const currentFileState = flatFiles[fileItem.path] || fileItem;
        setEditorContent(currentFileState.content);
        setUnsavedChanges(false);
        setValidationErrors([]);
    };

    const handleEditorChange = (value) => {
        setEditorContent(value);
        if (autoSave) {
            setFlatFiles(prev => ({
                ...prev,
                [selectedFile.path]: { ...prev[selectedFile.path], content: value }
            }));
        } else {
            setUnsavedChanges(true);
        }
    };

    const handleManualSave = () => {
        if (!selectedFile) return;
        setFlatFiles(prev => ({
            ...prev,
            [selectedFile.path]: { ...prev[selectedFile.path], content: editorContent }
        }));
        setUnsavedChanges(false);
        setSnackbarOpen(true);
    };

    const handleEditorValidation = (markers) => {
        const errors = markers.filter(m => m.severity === 8);
        setValidationErrors(errors);
    };

    const handleDownloadFile = () => {
        if (!selectedFile) return;
        const blob = new Blob([editorContent], { type: 'text/plain' });
        saveAs(blob, selectedFile.name);
    };

    const handleDownloadProject = async () => {
        if (!project) return;

        try {
            const zip = new JSZip();

            Object.values(flatFiles).forEach(file => {
                zip.file(file.path, file.content);
            });

            const content = await zip.generateAsync({ type: "blob" });
            saveAs(content, `${project.projectSlug || 'project'}.zip`);

            Swal.fire({
                icon: 'success',
                title: 'Downloaded!',
                text: 'Project downloaded successfully with your changes',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error(err);
            Swal.fire({
                icon: 'error',
                title: 'Download Failed',
                text: 'Failed to create zip file',
            });
        }
    };

    const handleNavigateToError = (marker) => {
        if (editorRef.current) {
            editorRef.current.revealPosition({ lineNumber: marker.startLineNumber, column: marker.startColumn });
            editorRef.current.setPosition({ lineNumber: marker.startLineNumber, column: marker.startColumn });
            editorRef.current.focus();
        }
    };

    const handleAiEdit = async () => {
        if (!selectedFile || !aiInstruction.trim()) return;

        setIsAiProcessing(true);
        try {
            const res = await aiEditCode({
                currentCode: editorContent,
                userInstruction: aiInstruction,
                fileContext: selectedFile.path,
                language: getLanguageFromFilename(selectedFile.path)
            });

            if (res.data.updatedCode) {
                handleEditorChange(res.data.updatedCode);
                setAiInstruction('');
                Swal.fire({
                    icon: 'success',
                    title: 'Code Updated',
                    text: 'AI has successfully updated your code!',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            console.error(err);
            Swal.fire({
                icon: 'error',
                title: 'AI Edit Failed',
                text: 'Failed to process AI instruction. Please try again.',
            });
        } finally {
            setIsAiProcessing(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', height: '80vh', alignItems: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 4 }}>
                <Typography color="error">{error}</Typography>
                <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
            </Box>
        );
    }

    return (
        <Box sx={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column', p: 2 }}>
            <SEO title={project?.projectName || 'Project'} description="View and edit your project code." />
            <Paper sx={{ p: 2, mb: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={() => navigate('/dashboard')}>
                        <ArrowBackIcon />
                    </IconButton>
                    {isMobile && (
                        <IconButton onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)} color="primary">
                            <FolderIcon />
                        </IconButton>
                    )}
                    <Box>
                        <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                            {project?.projectName}
                        </Typography>
                        <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            <Link underline="hover" color="inherit" onClick={() => navigate('/dashboard')} sx={{ cursor: 'pointer' }}>
                                Projects
                            </Link>
                            <Typography color="text.primary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{project?.projectSlug}</Typography>
                        </Breadcrumbs>
                    </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                        {autoSave ? 'Auto-save: ON' : 'Auto-save: OFF'}
                    </Typography>

                    <Button
                        startIcon={<DownloadIcon />}
                        variant="contained"
                        onClick={handleDownloadProject}
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                        {isMobile ? 'Download' : 'Download Project (ZIP)'}
                    </Button>
                </Box>
            </Paper>

            {/* Mobile File Tree Drawer */}
            {isMobile && (
                <Drawer
                    anchor="left"
                    open={mobileDrawerOpen}
                    onClose={() => setMobileDrawerOpen(false)}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
                    }}
                >
                    <Box sx={{ p: 2 }}>
                        <Typography variant="subtitle2" sx={{ px: 1, py: 1, fontWeight: 'bold', color: 'text.secondary' }}>
                            Project Structure
                        </Typography>
                        <Divider />
                        <List component="nav" dense>
                            {Object.values(fileTree).map((item) => (
                                <FileTreeItem
                                    key={item.name}
                                    item={item}
                                    onSelect={(file) => {
                                        handleFileSelect(file);
                                        setMobileDrawerOpen(false);
                                    }}
                                    selectedPath={selectedFile?.path}
                                />
                            ))}
                        </List>
                    </Box>
                </Drawer>
            )}

            <Grid container spacing={2} sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Grid size={{ xs: 12, md: 3 }} sx={{ height: '100%', display: { xs: 'none', md: 'block' } }}>
                    <Paper sx={{ height: '100%', overflowY: 'auto', p: 1 }}>
                        <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 'bold', color: 'text.secondary' }}>
                            Project Structure
                        </Typography>
                        <Divider />
                        <List component="nav" dense>
                            {Object.values(fileTree).map((item) => (
                                <FileTreeItem
                                    key={item.name}
                                    item={item}
                                    onSelect={handleFileSelect}
                                    selectedPath={selectedFile?.path}
                                />
                            ))}
                        </List>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 9 }} sx={{ height: '100%' }}>
                    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        {selectedFile ? (
                            <>
                                <Box sx={{
                                    p: 1,
                                    px: 2,
                                    borderBottom: 1,
                                    borderColor: 'divider',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f5f5'
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CodeIcon color="action" fontSize="small" />
                                        <Typography variant="subtitle2" fontWeight="bold">
                                            {selectedFile.path}
                                        </Typography>
                                        {validationErrors.length > 0 && (
                                            <Typography variant="caption" color="error" sx={{ ml: 2, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <AlertseverityIcon severity="error" fontSize="inherit" />
                                                {validationErrors.length} Error{validationErrors.length > 1 ? 's' : ''}
                                            </Typography>
                                        )}
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        {!autoSave && (
                                            <Tooltip title={validationErrors.length > 0 ? "Cannot save while there are syntax errors" : "Save changes locally"}>
                                                <span>
                                                    <Button
                                                        size="small"
                                                        startIcon={<SaveIcon />}
                                                        onClick={handleManualSave}
                                                        variant="contained"
                                                        color={unsavedChanges ? "primary" : "inherit"}
                                                        disabled={!unsavedChanges || validationErrors.length > 0}
                                                        sx={{ height: 28 }}
                                                    >
                                                        Save
                                                    </Button>
                                                </span>
                                            </Tooltip>
                                        )}
                                        <Button
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            onClick={handleDownloadFile}
                                            variant="outlined"
                                            sx={{ height: 28 }}
                                        >
                                            Download File
                                        </Button>
                                    </Box>
                                </Box>
                                <Box sx={{ flexGrow: 1, overflow: 'hidden', position: 'relative' }}>
                                    <Editor
                                        height="100%"
                                        language={getLanguageFromFilename(selectedFile.path)}
                                        value={editorContent}
                                        theme="vs-dark"
                                        onChange={handleEditorChange}
                                        onValidate={handleEditorValidation}
                                        onMount={(editor) => { editorRef.current = editor; }}
                                        options={{
                                            minimap: { enabled: true },
                                            fontSize: 14,
                                            scrollBeyondLastLine: false,
                                            automaticLayout: true,
                                            readOnly: false
                                        }}
                                    />
                                    {isAiProcessing && (
                                        <Box sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            bgcolor: 'rgba(255, 255, 255, 0.8)',
                                            zIndex: 10,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backdropFilter: 'blur(2px)'
                                        }}>
                                            <CircularProgress size={40} thickness={4} />
                                            <Typography variant="h6" sx={{ mt: 2, color: 'primary.main', fontWeight: 'bold' }}>
                                                AI is coding...
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                This may take a few seconds
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>

                                <Box sx={{
                                    p: 2,
                                    borderTop: 1,
                                    borderColor: 'divider',
                                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.2)' : '#1e1e1e'
                                }}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Ask AI to edit this file..."
                                        value={aiInstruction}
                                        onChange={(e) => setAiInstruction(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && !isAiProcessing && handleAiEdit()}
                                        disabled={isAiProcessing || !selectedFile}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <AutoAwesomeIcon sx={{ color: '#4caf50' }} fontSize="small" />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={handleAiEdit}
                                                        disabled={!aiInstruction.trim() || isAiProcessing}
                                                        sx={{ color: '#4caf50' }}
                                                        edge="end"
                                                        size="small"
                                                    >
                                                        {isAiProcessing ? <CircularProgress size={20} color="inherit" /> : <SendIcon fontSize="small" />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                            sx: {
                                                color: 'white',
                                                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#2d2d2d',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#424242'
                                                },
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.3)' : '#616161'
                                                },
                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: '#4caf50'
                                                }
                                            }
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 1
                                            }
                                        }}
                                    />
                                </Box>

                                {validationErrors.length > 0 && (
                                    <Box sx={{
                                        maxHeight: '150px',
                                        overflowY: 'auto',
                                        borderTop: 1,
                                        borderColor: 'divider',
                                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(211, 47, 47, 0.1)' : '#fff0f0'
                                    }}>
                                        <Box sx={{
                                            p: 1,
                                            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(211, 47, 47, 0.2)' : '#ffebee',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            position: 'sticky',
                                            top: 0,
                                            zIndex: 1
                                        }}>
                                            <Typography variant="subtitle2" color="error" fontWeight="bold">
                                                Error List ({validationErrors.length})
                                            </Typography>
                                        </Box>
                                        <List dense disablePadding>
                                            {validationErrors.map((error, index) => (
                                                <ListItemButton
                                                    key={`${error.startLineNumber}-${error.startColumn}-${index}`}
                                                    onClick={() => handleNavigateToError(error)}
                                                    divider
                                                    sx={{ py: 0.5 }}
                                                >
                                                    <ListItemIcon sx={{ minWidth: 36 }}>
                                                        <AlertseverityIcon severity="error" color="error" fontSize="small" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={error.message}
                                                        primaryTypographyProps={{ variant: 'body2', color: 'error', noWrap: true }}
                                                        secondary={`Line ${error.startLineNumber}, Column ${error.startColumn}`}
                                                        secondaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                                                    />
                                                </ListItemButton>
                                            ))}
                                        </List>
                                    </Box>
                                )}
                            </>
                        ) : (
                            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
                                <Typography>Select a file to view content</Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>

            <Snackbar
                open={snackbarOpen}
                autoHideDuration={2000}
                onClose={() => setSnackbarOpen(false)}
                message="File Saved Locally"
            />
        </Box>
    );
}

const AlertseverityIcon = ({ severity, ...props }) => {
    return <Box component="span" sx={{ color: 'error.main', display: 'inline-flex', ...props.sx }}><svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" {...props}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" /></svg></Box>;
};
