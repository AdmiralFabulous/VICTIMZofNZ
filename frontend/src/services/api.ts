import axios from 'axios';
import { auth } from '../config/firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  deleteAccount: () => api.delete('/auth/account'),
};

// Email APIs
export const emailAPI = {
  getAuthUrl: () => api.get('/email/auth-url'),
  authCallback: (code: string) => api.post('/email/auth-callback', { code }),
  fetchEmails: (maxResults?: number, query?: string) =>
    api.post('/email/fetch', { maxResults, query }),
  listEmails: (limit?: number) => api.get('/email/list', { params: { limit } }),
  clearEmails: () => api.delete('/email/clear'),
};

// Analysis APIs
export const analysisAPI = {
  analyzeEmails: (emailIds?: string[]) =>
    api.post('/analysis/analyze-emails', { emailIds }),
  getHistory: () => api.get('/analysis/history'),
  getAnalysis: (analysisId: string) => api.get(`/analysis/${analysisId}`),
};

// Story APIs
export const storyAPI = {
  createStory: (data: any) => api.post('/stories', data),
  getPublicStories: (params?: any) => api.get('/stories/public', { params }),
  getStory: (storyId: string) => api.get(`/stories/${storyId}`),
  getMyStories: () => api.get('/stories/user/me'),
  updateStory: (storyId: string, data: any) => api.put(`/stories/${storyId}`, data),
  deleteStory: (storyId: string) => api.delete(`/stories/${storyId}`),
  supportStory: (storyId: string) => api.post(`/stories/${storyId}/support`),
};

// Directory APIs
export const directoryAPI = {
  searchDepartments: (search?: string, sortBy?: string) =>
    api.get('/directory/departments', { params: { search, sortBy } }),
  getDepartment: (departmentName: string) =>
    api.get(`/directory/departments/${encodeURIComponent(departmentName)}`),
  searchAgents: (search?: string, department?: string, sortBy?: string) =>
    api.get('/directory/agents', { params: { search, department, sortBy } }),
  getAgent: (agentId: string) => api.get(`/directory/agents/${agentId}`),
  getStats: () => api.get('/directory/stats'),
};

export default api;
