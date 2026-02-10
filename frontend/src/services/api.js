import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    changePassword: (passwords) => api.post('/auth/change-password', passwords),
};

// User API
export const userAPI = {
    getAll: (params) => api.get('/users', { params }),
    getById: (id) => api.get(`/users/${id}`),
    create: (userData) => api.post('/users', userData),
    update: (id, userData) => api.put(`/users/${id}`, userData),
    delete: (id) => api.delete(`/users/${id}`),
    getDashboardStats: () => api.get('/users/dashboard/stats'),
};

// Store API
export const storeAPI = {
    getAll: (params) => api.get('/stores', { params }),
    getById: (id) => api.get(`/stores/${id}`),
    create: (storeData) => api.post('/stores', storeData),
    update: (id, storeData) => api.put(`/stores/${id}`, storeData),
    delete: (id) => api.delete(`/stores/${id}`),
    getOwnerRatings: () => api.get('/stores/owner/ratings'),
};

// Rating API
export const ratingAPI = {
    submit: (ratingData) => api.post('/ratings', ratingData),
    getUserRating: (storeId) => api.get(`/ratings/user/store/${storeId}`),
    getStoreRatings: (storeId) => api.get(`/ratings/store/${storeId}`),
    delete: (id) => api.delete(`/ratings/${id}`),
};

export default api;
