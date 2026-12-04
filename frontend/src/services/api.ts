import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: Partial<{ name: string; theme: string; chatSettings: unknown }>) =>
    api.patch('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch('/auth/password', data),
};

export const conversationApi = {
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get('/conversations', { params }),
  create: (data: { title?: string }) =>
    api.post('/conversations', data),
  get: (id: string) =>
    api.get(`/conversations/${id}`),
  update: (id: string, data: { title: string }) =>
    api.patch(`/conversations/${id}`, data),
  delete: (id: string) =>
    api.delete(`/conversations/${id}`),
  deleteAll: () =>
    api.delete('/conversations'),
  search: (params: { q: string; page?: number; limit?: number }) =>
    api.get('/conversations/search', { params }),
};

export const messageApi = {
  getAll: (conversationId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/conversations/${conversationId}/messages`, { params }),
  send: (conversationId: string, data: { content: string }) =>
    api.post(`/conversations/${conversationId}/messages`, data),
  regenerate: (messageId: string) =>
    api.post(`/messages/${messageId}/regenerate`),
  feedback: (messageId: string, data: { rating: 'positive' | 'negative'; comment?: string }) =>
    api.post(`/messages/${messageId}/feedback`, data),
  stop: (messageId: string) =>
    api.post(`/messages/${messageId}/stop`),
};

export const adminApi = {
  getAnalytics: () => api.get('/admin/analytics'),
  getUsers: (params?: { page?: number; limit?: number }) =>
    api.get('/admin/users', { params }),
};