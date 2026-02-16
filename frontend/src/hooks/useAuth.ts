import { useState, useEffect } from 'react';
import { authApi, type LoginDto, type RegisterDto } from '../api/auth';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: !!localStorage.getItem('accessToken'),
    isLoading: true,
  });

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    setAuthState({
      isAuthenticated: !!token,
      isLoading: false,
    });
  }, []);

  const login = async (data: LoginDto) => {
    try {
      const response = await authApi.login(data);
      localStorage.setItem('accessToken', response.data.accessToken);
      setAuthState({ isAuthenticated: true, isLoading: false });
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: RegisterDto) => {
    try {
      const response = await authApi.register(data);
      localStorage.setItem('accessToken', response.data.accessToken);
      setAuthState({ isAuthenticated: true, isLoading: false });
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    setAuthState({ isAuthenticated: false, isLoading: false });
  };

  return {
    ...authState,
    login,
    register,
    logout,
  };
};
