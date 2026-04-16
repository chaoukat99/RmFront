import axios, { AxiosInstance } from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { Platform } from 'react-native';

// Use 10.0.2.2 for Android emulator, localhost for iOS simulator, or your local IP for physical devices
// Adjust based on how you are running the app (e.g. localhost, 127.0.0.1, or 192.x.x.x if on real device)
const getBaseUrl = () => {
    return 'http://192.168.1.40:5000';
};

export const BASE_URL = getBaseUrl();
export const API_URL = `${BASE_URL}/api`;
export const UPLOADS_URL = `${BASE_URL}`;

export const api: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Optional: Response interceptor to handle 401 token expiry globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // e.g. useAuthStore.getState().logout();
        }
        return Promise.reject(error);
    }
);

export default api;
