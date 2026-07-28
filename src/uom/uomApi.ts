import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  ProductUnit,
  ProductUnitPayload,
  UnitConversion,
  UnitConversionPayload,
  UnitConversionSimulateRequest,
  UnitConversionSimulateResponse,
  UnitOfMeasure,
  UnitOfMeasureListParams,
  UnitOfMeasurePayload,
} from '@/uom/types';

export const uomApi = {
  list(params: UnitOfMeasureListParams = {}) {
    return http.get<PageResponse<UnitOfMeasure>>('/api/v1/units-of-measure', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 50,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<UnitOfMeasure>>(`/api/v1/units-of-measure/${id}`);
  },

  create(payload: UnitOfMeasurePayload) {
    return http.post<ApiResponse<UnitOfMeasure>>('/api/v1/units-of-measure', payload);
  },

  update(id: string, payload: UnitOfMeasurePayload) {
    return http.put<ApiResponse<UnitOfMeasure>>(`/api/v1/units-of-measure/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<UnitOfMeasure>>(`/api/v1/units-of-measure/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<UnitOfMeasure>>(`/api/v1/units-of-measure/${id}/inactivate`);
  },
};

export const unitConversionsApi = {
  list(params: { page?: number; size?: number } = {}) {
    return http.get<PageResponse<UnitConversion>>('/api/v1/unit-conversions', {
      params: { page: params.page ?? 0, size: params.size ?? 50 },
    });
  },

  create(payload: UnitConversionPayload) {
    return http.post<ApiResponse<UnitConversion>>('/api/v1/unit-conversions', payload);
  },

  remove(id: string) {
    return http.delete<void>(`/api/v1/unit-conversions/${id}`);
  },

  simulate(payload: UnitConversionSimulateRequest) {
    return http.post<ApiResponse<UnitConversionSimulateResponse>>(
      '/api/v1/unit-conversions/simulate',
      payload,
    );
  },
};

export const productUnitsApi = {
  get(productId: string) {
    return http.get<ApiResponse<ProductUnit>>(`/api/v1/products/${productId}/units`);
  },

  upsert(productId: string, payload: ProductUnitPayload) {
    return http.put<ApiResponse<ProductUnit>>(`/api/v1/products/${productId}/units`, payload);
  },
};
