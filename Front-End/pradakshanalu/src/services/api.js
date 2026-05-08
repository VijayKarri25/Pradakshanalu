import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('jwt_token');
      if (window.location.pathname !== '/') window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

export const sessionApi = {
  startSession: (data) => api.post('/pradakshanalu/start', data),
  updateRound: (sessionId, round) => api.put(`/pradakshanalu/${sessionId}/round?round=${round}`),
  completeSession: (id) => api.put(`/pradakshanalu/${id}/complete`),
  getMySessions: () => api.get('/pradakshanalu/my-sessions'),
};

export const songApi = {
  getTodaysSongs: () => api.get('/god-songs/today'),
  getAllSongs: () => api.get('/god-songs'),
};

export default api;