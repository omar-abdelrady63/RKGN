import axios from 'axios';

const api = axios.create({
    baseURL: '/api'
});

// Interceptor to add token to requests
api.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    error => Promise.reject(error)
);

export const getProjects = () => api.get('/projects');
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (projectData) => api.post('/projects', projectData);
export const updateProject = (id, projectData) => api.put(`/projects/${id}`, projectData);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const downloadProject = (id) => api.get(`/generate/${id}/download`, { responseType: 'blob' });
export const getProjectPreview = (id) => api.get(`/generate/${id}/preview`);
export const aiEditCode = (data) => api.post('/ai/edit', data);
export const uploadAvatar = (formData) => api.post('/user/avatar', formData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});

export default api;
