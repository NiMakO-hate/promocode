import { apiClient } from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  name: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
}

export const authApi = {
  login: (data: LoginDto) =>
    apiClient.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterDto) =>
    apiClient.post<AuthResponse>('/auth/register', data),
};
