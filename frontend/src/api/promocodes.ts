import { apiClient } from './client';

export interface Promocode {
  _id: string;
  code: string;
  discountPercent: number;
  totalLimit: number;
  perUserLimit: number;
  startsAt?: string;
  endsAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePromocodeDto {
  code: string;
  discountPercent: number;
  totalLimit: number;
  perUserLimit: number;
  startsAt?: string;
  endsAt?: string;
  isActive?: boolean;
}

export interface UpdatePromocodeDto {
  code?: string;
  discountPercent?: number;
  totalLimit?: number;
  perUserLimit?: number;
  startsAt?: string;
  endsAt?: string;
  isActive?: boolean;
}

export const promocodesApi = {
  getAll: () => apiClient.get<Promocode[]>('/promocodes'),
  getById: (id: string) => apiClient.get<Promocode>(`/promocodes/${id}`),
  create: (data: CreatePromocodeDto) =>
    apiClient.post<Promocode>('/promocodes', data),
  update: (id: string, data: UpdatePromocodeDto) =>
    apiClient.patch<Promocode>(`/promocodes/${id}`, data),
  deactivate: (id: string) =>
    apiClient.patch<Promocode>(`/promocodes/${id}/deactivate`),
  remove: (id: string) => apiClient.delete(`/promocodes/${id}`),
};
