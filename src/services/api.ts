// src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://nodejsauthsystem-production.up.railway.app/api',
  withCredentials: true, // ← IMPORTANT: Send cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add access token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 error and haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Call refresh token endpoint
        const baseURL = import.meta.env.VITE_API_URL || 'https://nodejsauthsystem-production.up.railway.app/api';
        const { data } = await axios.post(
          `${baseURL}/auth/refresh-token`, // ← Fixed: Full URL with /auth/refresh-token
          { refreshToken },
          { withCredentials: true }
        );

        const newAccessToken = data.data.accessToken; // ← Fixed: data.data.accessToken
        
        // Save new access token
        localStorage.setItem('accessToken', newAccessToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;