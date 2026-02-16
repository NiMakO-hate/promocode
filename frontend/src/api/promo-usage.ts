import { apiClient } from './client';

export interface PromoUsage {
  _id: string;
  userId: string;
  orderId: string;
  promocodeId: string;
  discountAmount: number;
  createdAt: string;
}

export const promoUsageApi = {
  getAll: () => apiClient.get<PromoUsage[]>('/promo-usage'),
};
