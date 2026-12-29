import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Seed header if token is already present
const savedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
if (savedToken) {
  client.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
}

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    // Never auto-redirect on login or register endpoints
    if (error.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      // Only clear and redirect if /auth/me rejected (session definitively dead)
      if (url.includes('/auth/me')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete client.defaults.headers.common['Authorization'];
        const path = window.location.pathname;
        if (!path.startsWith('/login') && !path.startsWith('/register') && !path.startsWith('/portfolio') && path !== '/') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default client;
