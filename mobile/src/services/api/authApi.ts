import { apiClient } from './apiClient';
import { UserRole } from '../../../../shared/types';

export interface LoginResponse {
  success: boolean;
  data: {
    user: any;
    token: string;
  };
  message?: string;
}

export interface RegisterResponse {
  success: boolean;
  data: {
    user: any;
    token: string;
  };
  message?: string;
}

export interface VerifyTokenResponse {
  success: boolean;
  data: {
    user: any;
  };
  message?: string;
}

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (
    username: string, 
    email: string, 
    password: string, 
    role: UserRole
  ): Promise<RegisterResponse> => {
    const response = await apiClient.post('/auth/register', {
      username,
      email,
      password,
      role
    });
    return response.data;
  },

  verifyToken: async (token: string): Promise<VerifyTokenResponse> => {
    const response = await apiClient.get('/auth/verify', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  },

  forgotPassword: async (email: string): Promise<any> => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string): Promise<any> => {
    const response = await apiClient.post('/auth/reset-password', {
      token,
      newPassword
    });
    return response.data;
  }
};