import axios from 'axios';

/**
 * Shared axios instance for all API calls.
 * - Base URL set once — no repeated localhost:5000 strings in every file
 * - 8-second timeout so a hung backend never freezes the UI
 * - Auto-attaches Authorization header from localStorage (auth-storage)
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — inject auth token automatically
api.interceptors.request.use((config) => {
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const { state } = JSON.parse(stored);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    }
  } catch {
    // no-op if localStorage unavailable
  }
  return config;
});

// Response interceptor — normalize error messages
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.code === 'ECONNABORTED') {
      err.message = 'Request timed out. Please check your connection.';
    } else if (!err.response) {
      err.message = 'Cannot reach server. Is the backend running?';
    }
    return Promise.reject(err);
  }
);

export default api;
