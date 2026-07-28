import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { Category, CategoryListParams, CategoryPayload } from '@/categories/types';

export const categoriesApi = {
  list(params: CategoryListParams = {}) {
    return http.get<PageResponse<Category>>('/api/v1/categories', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        name: params.name || undefined,
        status: params.status || undefined,
        parentId: params.parentId || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Category>>(`/api/v1/categories/${id}`);
  },

  create(payload: CategoryPayload) {
    return http.post<ApiResponse<Category>>('/api/v1/categories', payload);
  },

  update(id: string, payload: CategoryPayload) {
    return http.put<ApiResponse<Category>>(`/api/v1/categories/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Category>>(`/api/v1/categories/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Category>>(`/api/v1/categories/${id}/inactivate`);
  },
};
