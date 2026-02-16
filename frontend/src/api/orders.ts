import { apiClient } from './client';

export interface Order {
  _id: string;
  userId: string;
  amount: number;
  promocodeId?: string;
  discountAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApplyPromocodeDto {
  amount: number;
  promocodeCode: string;
}

export const ordersApi = {
  getAll: () => apiClient.get<Order[]>('/orders'),
  getMy: () => apiClient.get<Order[]>('/orders/my'),
  applyPromocode: (data: ApplyPromocodeDto) =>
    apiClient.post<Order>('/orders/apply-promocode', data),
};
