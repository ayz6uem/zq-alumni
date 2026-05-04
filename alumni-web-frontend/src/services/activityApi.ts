import api from './api';
import { AlumniActivity, ActivityRegistration, PageResult, ApiResponse, ActivityStatus } from '@/types';

export const activityApi = {
  createActivity: (data: any) => api.post<ApiResponse<AlumniActivity>>('/activities', data),
  getActivityList: (params?: any) =>
    api.get<ApiResponse<PageResult<AlumniActivity>>>('/activities', { params }),
  getActivityDetail: (id: number) => api.get<ApiResponse<AlumniActivity>>(`/activities/${id}`),
  registerActivity: (activityId: number) =>
    api.post<ApiResponse<ActivityRegistration>>(`/activities/${activityId}/register`),
  checkIn: (activityId: number) =>
    api.post<ApiResponse<void>>(`/activities/${activityId}/checkin`),
};
