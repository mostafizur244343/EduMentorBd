import axios from 'axios';

const api = axios.create({
    // Prefer Vite env; otherwise fall back to the ASP.NET Core
    // Kestrel URL from launchSettings.json (http://localhost:5027).
    baseURL: (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:5027/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Add Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle Unauthorized
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            // window.location.href = '/login'; // Optional: Redirect on 401
        }
        return Promise.reject(error);
    }
);

export default api;
