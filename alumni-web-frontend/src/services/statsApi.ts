import api from './api';
import { ApiResponse } from '@/types';

export const statsApi = {
  getStats: () => api.get<ApiResponse<any>>('/stats'),
  getDistributionByYear: () => api.get<ApiResponse<any[]>>('/stats/year-distribution'),
  getDistributionByCity: () => api.get<ApiResponse<any[]>>('/stats/city-distribution'),
  getDistributionByIndustry: () => api.get<ApiResponse<any[]>>('/stats/industry-distribution'),
};
