import api from './api';
import { AlumniProfile, EducationHistory, CareerHistory, PageResult, ApiResponse, AlumniStatus } from '@/types';

export const alumniApi = {
  register: (data: any) => api.post<ApiResponse<number>>('/alumni/register', data),
  updateProfile: (data: any) => api.put<ApiResponse<AlumniProfile>>('/alumni/profile', data),
  getMyProfile: () => api.get<ApiResponse<any>>('/alumni/profile/mine'),
  getAlumniList: (params?: any) => api.get<ApiResponse<PageResult<AlumniProfile>>>('/alumni', { params }),
  getAlumniDetail: (id: number) => api.get<ApiResponse<any>>(`/alumni/${id}`),
  reviewAlumni: (id: number, status: AlumniStatus, remark?: string) =>
    api.put<ApiResponse<void>>(`/alumni/${id}/review`, { status, remark }),
  getClasses: () => api.get<ApiResponse<any[]>>('/alumni/classes'),
  getClassMembers: (classId: number) => api.get<ApiResponse<any[]>>(`/alumni/classes/${classId}/members`),
  exportAlumni: (params?: any) =>
    api.get('/alumni/export', { params, responseType: 'blob' }),
};
