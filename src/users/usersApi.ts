import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  RoleSummary,
  User,
  UserCreatePayload,
  UserListParams,
  UserUpdatePayload,
} from '@/users/types';

export const usersApi = {
  list(params: UserListParams = {}) {
    return http.get<PageResponse<User>>('/api/v1/users', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<User>>(`/api/v1/users/${id}`);
  },

  create(payload: UserCreatePayload) {
    return http.post<ApiResponse<User>>('/api/v1/users', payload);
  },

  update(id: string, payload: UserUpdatePayload) {
    return http.put<ApiResponse<User>>(`/api/v1/users/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<User>>(`/api/v1/users/${id}/activate`);
  },

  deactivate(id: string) {
    return http.patch<ApiResponse<User>>(`/api/v1/users/${id}/deactivate`);
  },

  block(id: string) {
    return http.patch<ApiResponse<User>>(`/api/v1/users/${id}/block`);
  },

  unblock(id: string) {
    return http.patch<ApiResponse<User>>(`/api/v1/users/${id}/unblock`);
  },

  listRoles() {
    return http.get<ApiResponse<RoleSummary[]>>('/api/v1/roles');
  },
};
