// api.js - API calls to backend
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Upload and analyze resume
 */
export const analyzeResume = async (file) => {
  try {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/upload/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to analyze resume' };
  }
};

/**
 * Get all resumes
 */
export const getAllResumes = async () => {
  try {
    const response = await api.get('/upload/resumes');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch resumes' };
  }
};

/**
 * Get resume by ID
 */
export const getResumeById = async (id) => {
  try {
    const response = await api.get(`/upload/resumes/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch resume' };
  }
};

/**
 * Health check
 */
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'API not reachable' };
  }
};

export default api;