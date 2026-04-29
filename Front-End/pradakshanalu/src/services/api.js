import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401 (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Session expired or invalid. Logging out...');
      localStorage.removeItem('jwt_token');
      // Avoid redirect loop if already on root
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      } else {
        // Force re-render by dispatching a storage event
        window.dispatchEvent(new StorageEvent('storage', { key: 'jwt_token' }));
      }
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
};

export default api;