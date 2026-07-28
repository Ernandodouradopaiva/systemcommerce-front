import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { Product, ProductListParams, ProductPayload } from '@/products/types';

export const productsApi = {
  list(params: ProductListParams = {}) {
    return http.get<PageResponse<Product>>('/api/v1/products', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        name: params.name || undefined,
        sku: params.sku || undefined,
        barcode: params.barcode || undefined,
        categoryId: params.categoryId || undefined,
        brandId: params.brandId || undefined,
        manufacturerId: params.manufacturerId || undefined,
        productLineId: params.productLineId || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Product>>(`/api/v1/products/${id}`);
  },

  create(payload: ProductPayload) {
    return http.post<ApiResponse<Product>>('/api/v1/products', payload);
  },

  update(id: string, payload: ProductPayload) {
    return http.put<ApiResponse<Product>>(`/api/v1/products/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Product>>(`/api/v1/products/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Product>>(`/api/v1/products/${id}/inactivate`);
  },
};
