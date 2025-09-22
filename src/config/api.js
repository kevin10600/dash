// API configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// API endpoints
export const API_ENDPOINTS = {
    kpis: '/kpis/',
    upload: '/kpis/upload/'
};

// Construct full API URL
export const getApiUrl = (endpoint) => `${API_BASE_URL}${endpoint}`;
