import axios from 'axios';
import {
    mockAuthAPI,
    mockDashboardAPI,
    mockCandidatesAPI,
    mockInternshipsAPI,
    mockApplicationsAPI
} from './mockApi';

// Flag to use mock API (set to true when backend is not available)
const USE_MOCK_API = false; // Set to false when backend is ready

// Create axios instance with base configuration
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token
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

// Response interceptor to handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/signin';
        }
        return Promise.reject(error);
    }
);

// Real API implementations
const realAuthAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/me'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (data) => api.put('/auth/password', data),
};

const realDashboardAPI = {
    getStats: () => api.get('/dashboard/stats'),
    getRecommendations: () => api.get('/dashboard/recommendations'),
};

const realCandidatesAPI = {
    create: (data) => api.post('/candidates', data),
    uploadResume: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/upload-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};

const realInternshipsAPI = {
    getAll: (params) => api.get('/internships', { params }),
    getById: (id) => api.get(`/internships/${id}`),
    getSectors: () => api.get('/sectors'),
    getSkills: (sector) => api.get(`/skills/${encodeURIComponent(sector)}`),
};

const realApplicationsAPI = {
    getAll: () => api.get('/applications'),
    apply: (internshipId) => api.post(`/applications/${internshipId}`),
    getGapAnalysis: (candidateId, internshipId) =>
        api.get(`/gap-analysis/${candidateId}/${internshipId}`),
};

// Export either mock or real API based on USE_MOCK_API flag
export const authAPI = USE_MOCK_API ? mockAuthAPI : realAuthAPI;
export const dashboardAPI = USE_MOCK_API ? mockDashboardAPI : realDashboardAPI;
export const candidatesAPI = USE_MOCK_API ? mockCandidatesAPI : realCandidatesAPI;
export const internshipsAPI = USE_MOCK_API ? mockInternshipsAPI : realInternshipsAPI;
export const applicationsAPI = USE_MOCK_API ? mockApplicationsAPI : realApplicationsAPI;

export default api;
