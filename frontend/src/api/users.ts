import { apiClient } from './client';

export interface User {
  _id: string;
  email: string;
  name: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserDto {
  name?: string;
  phone?: string;
  isActive?: boolean;
}

export const usersApi = {
  getMe: () => apiClient.get<User>('/users/me'),
  getAll: () => apiClient.get<User[]>('/users'),
  getById: (id: string) => apiClient.get<User>(`/users/${id}`),
  update: (id: string, data: UpdateUserDto) =>
    apiClient.patch<User>(`/users/${id}`, data),
  deactivate: (id: string) =>
    apiClient.patch<User>(`/users/${id}/deactivate`),
};
