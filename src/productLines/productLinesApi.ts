import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { ProductLine, ProductLineListParams, ProductLinePayload } from '@/productLines/types';

export const productLinesApi = {
  list(params: ProductLineListParams = {}) {
    return http.get<PageResponse<ProductLine>>('/api/v1/product-lines', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        brandId: params.brandId || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<ProductLine>>(`/api/v1/product-lines/${id}`);
  },

  create(payload: ProductLinePayload) {
    return http.post<ApiResponse<ProductLine>>('/api/v1/product-lines', payload);
  },

  update(id: string, payload: ProductLinePayload) {
    return http.put<ApiResponse<ProductLine>>(`/api/v1/product-lines/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<ProductLine>>(`/api/v1/product-lines/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<ProductLine>>(`/api/v1/product-lines/${id}/inactivate`);
  },
};
