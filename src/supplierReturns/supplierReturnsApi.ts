import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  SupplierReturn,
  SupplierReturnCreatePayload,
  SupplierReturnListParams,
  SupplierReturnStatusHistory,
  SupplierReturnUpdatePayload,
} from '@/supplierReturns/types';

export const supplierReturnsApi = {
  list(params: SupplierReturnListParams = {}) {
    return http.get<PageResponse<SupplierReturn>>('/api/v1/supplier-returns', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        status: params.status || undefined,
        storeId: params.storeId || undefined,
        supplierId: params.supplierId || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<SupplierReturnStatusHistory[]>>(
      `/api/v1/supplier-returns/${id}/status-history`,
    );
  },

  create(payload: SupplierReturnCreatePayload) {
    return http.post<ApiResponse<SupplierReturn>>('/api/v1/supplier-returns', payload);
  },

  update(id: string, payload: SupplierReturnUpdatePayload) {
    return http.put<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}`, payload);
  },

  submit(id: string) {
    return http.post<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}/submit`);
  },

  approve(id: string) {
    return http.post<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}/approve`);
  },

  reject(id: string, reason: string) {
    return http.post<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}/reject`, {
      reason,
    });
  },

  dispatch(id: string) {
    return http.post<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}/dispatch`);
  },

  complete(id: string) {
    return http.post<ApiResponse<SupplierReturn>>(`/api/v1/supplier-returns/${id}/complete`);
  },

  cancel(id: string, reason?: string) {
    return http.post<ApiResponse<SupplierReturn>>(
      `/api/v1/supplier-returns/${id}/cancel`,
      reason ? { reason } : {},
    );
  },
};
