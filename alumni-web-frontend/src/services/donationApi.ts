import api from './api';
import { AlumniDonation, DonationCertificate, PageResult, ApiResponse } from '@/types';

export const donationApi = {
  createDonation: (data: any) => api.post<ApiResponse<AlumniDonation>>('/donations', data),
  getMyDonations: () => api.get<ApiResponse<AlumniDonation[]>>('/donations/mine'),
  getDonationLeaderboard: (params?: { year?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/donations/leaderboard', { params }),
  confirmDonation: (id: number) =>
    api.post<ApiResponse<DonationCertificate>>(`/donations/${id}/confirm`),
};
