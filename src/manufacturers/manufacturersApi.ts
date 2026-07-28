import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { Manufacturer, ManufacturerListParams, ManufacturerPayload } from '@/manufacturers/types';

export const manufacturersApi = {
  list(params: ManufacturerListParams = {}) {
    return http.get<PageResponse<Manufacturer>>('/api/v1/manufacturers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Manufacturer>>(`/api/v1/manufacturers/${id}`);
  },

  create(payload: ManufacturerPayload) {
    return http.post<ApiResponse<Manufacturer>>('/api/v1/manufacturers', payload);
  },

  update(id: string, payload: ManufacturerPayload) {
    return http.put<ApiResponse<Manufacturer>>(`/api/v1/manufacturers/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Manufacturer>>(`/api/v1/manufacturers/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Manufacturer>>(`/api/v1/manufacturers/${id}/inactivate`);
  },
};
