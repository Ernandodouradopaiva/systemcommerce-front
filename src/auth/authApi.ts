import { http } from '@/services/http';
import type { ApiResponse, AuthTokenResponse } from '@/types/api';

export type LoginPayload = {
  username: string;
  password: string;
};

export type MessageResponse = {
  message: string;
};

export type ForgotPasswordResponse = {
  message: string;
  resetToken?: string | null;
};

export const authApi = {
  login(payload: LoginPayload) {
    return http.post<ApiResponse<AuthTokenResponse>>('/api/v1/auth/login', payload);
  },

  logout(refreshToken: string) {
    return http.post<ApiResponse<MessageResponse>>('/api/v1/auth/logout', { refreshToken });
  },

  refresh(refreshToken: string) {
    return http.post<ApiResponse<AuthTokenResponse>>('/api/v1/auth/refresh', { refreshToken });
  },

  forgotPassword(email: string) {
    return http.post<ApiResponse<ForgotPasswordResponse>>('/api/v1/auth/password/forgot', {
      email,
    });
  },

  resetPassword(token: string, newPassword: string) {
    return http.post<ApiResponse<MessageResponse>>('/api/v1/auth/password/reset', {
      token,
      newPassword,
    });
  },

  changePassword(currentPassword: string, newPassword: string) {
    return http.post<ApiResponse<MessageResponse>>('/api/v1/auth/password/change', {
      currentPassword,
      newPassword,
    });
  },
};
