import api from './api';
import { LoginDTO } from '@/types';

export const authApi = {
  login: (data: LoginDTO) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
};
