import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_STORAGE_KEY = 'arshith_wifi_token';

// Centralized Axios instance configured for the Flask backend API.
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from storage to outgoing requests when available.
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(TOKEN_STORAGE_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API errors so UI components receive consistent error messages.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isNetworkError = !error.response;
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (isNetworkError
        ? 'Backend server is unreachable. Check API connection.'
        : 'An unexpected server error occurred.');

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status || 0;
    normalizedError.isNetworkError = isNetworkError;
    normalizedError.data = error.response?.data || null;

    return Promise.reject(normalizedError);
  }
);

export { API_BASE_URL, TOKEN_STORAGE_KEY };
export default api;
