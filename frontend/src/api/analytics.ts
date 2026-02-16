import { apiClient } from './client';

export interface AnalyticsFilter {
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UserStats {
  userId: string;
  ordersCount: number;
  totalAmount: number;
  promocodesUsed: number;
}

export interface PromocodeStats {
  promocodeId: string;
  promocodeCode: string;
  usageCount: number;
  uniqueUsers: number;
  totalRevenue: number;
}

export interface PromoUsageHistoryItem {
  id: string;
  userId: string;
  orderId: string;
  promocodeId: string;
  promocodeCode: string;
  discountAmount: number;
  orderAmount: number;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const analyticsApi = {
  getUserStats: (filter: AnalyticsFilter) =>
    apiClient.get<PaginatedResponse<UserStats>>('/analytics/users', {
      params: filter,
    }),

  getPromocodeStats: (filter: AnalyticsFilter) =>
    apiClient.get<PaginatedResponse<PromocodeStats>>('/analytics/promocodes', {
      params: filter,
    }),

  getPromoUsageHistory: (filter: AnalyticsFilter) =>
    apiClient.get<PaginatedResponse<PromoUsageHistoryItem>>(
      '/analytics/promo-usage',
      {
        params: filter,
      },
    ),
};
