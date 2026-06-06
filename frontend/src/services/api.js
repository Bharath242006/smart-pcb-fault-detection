import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  me: () => api.get('/auth/me'),
};

export const inspectionAPI = {
  upload: (file) => {
    const form = new FormData();
    form.append('file', file);
    // Let the browser set multipart boundary — do not force Content-Type
    return api.post('/upload', form, {
      headers: { 'Content-Type': undefined },
      transformRequest: [(data, headers) => {
        delete headers['Content-Type'];
        return data;
      }],
    });
  },
  detect: (pcbId) => api.post('/detect', { pcb_id: pcbId }),
  getInspections: () => api.get('/inspections'),
  getInspection: (id) => api.get(`/inspection/${id}`),
  getAnalytics: () => api.get('/analytics'),
  generateReport: (inspectionId) => api.post('/generate-report', { inspection_id: inspectionId }),
  getHistory: (params) => api.get('/history', { params }),
  deleteInspection: (id) => api.delete(`/history/${id}`),
};

export const staticUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const base = API_URL || '';
  return `${base}${path}`;
};

export default api;
