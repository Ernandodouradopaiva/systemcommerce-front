import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { Brand, BrandListParams, BrandPayload } from '@/brands/types';

export const brandsApi = {
  list(params: BrandListParams = {}) {
    return http.get<PageResponse<Brand>>('/api/v1/brands', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Brand>>(`/api/v1/brands/${id}`);
  },

  create(payload: BrandPayload) {
    return http.post<ApiResponse<Brand>>('/api/v1/brands', payload);
  },

  update(id: string, payload: BrandPayload) {
    return http.put<ApiResponse<Brand>>(`/api/v1/brands/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Brand>>(`/api/v1/brands/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Brand>>(`/api/v1/brands/${id}/inactivate`);
  },
};
