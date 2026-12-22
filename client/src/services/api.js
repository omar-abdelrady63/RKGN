import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    withCredentials: true
});

export const exchangeOAuthToken = (token) => api.post('/auth/exchange', { token });

export const getProjects = (params) => api.get('/projects', { params });
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (projectData) => api.post('/projects', projectData);
export const updateProject = (id, projectData) => api.put(`/projects/${id}`, projectData);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const downloadProject = (id) => api.get(`/generate/${id}/download`, { responseType: 'blob' });
export const getProjectPreview = (id) => api.get(`/generate/${id}/preview`);

export const getProjectVersions = (id) => api.get(`/projects/${id}/versions`);
export const createProjectVersion = (id, data) => api.post(`/projects/${id}/versions`, data);
export const restoreProjectVersion = (id, versionId) =>
    api.post(`/projects/${id}/versions/${versionId}/restore`);

export const getProjectShares = (id) => api.get(`/projects/${id}/shares`);
export const createProjectShare = (id, data) => api.post(`/projects/${id}/shares`, data);
export const revokeProjectShare = (shareId) => api.delete(`/shares/${shareId}`);
export const getSharedProject = (token) => api.get(`/share/${token}`);

export const getGitHubStatus = () => api.get('/github/status');
export const saveGitHubToken = (token) => api.post('/github/token', { token });
export const disconnectGitHub = () => api.delete('/github/token');
export const exportProjectToGitHub = (data) => api.post('/github/export', data);
export const syncProjectToGitHub = (data) => api.post('/github/sync', data);

export const getTemplates = (params) => api.get('/templates', { params });
export const getTemplate = (id) => api.get(`/templates/${id}`);

export const getAiUsage = () => api.get('/ai/usage');
export const aiEditCode = (data) => api.post('/ai/edit', data);
export const aiIterateProject = (data) => api.post('/ai/project', data);

export const uploadAvatar = (formData) => api.post('/user/avatar', formData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});

export default api;
