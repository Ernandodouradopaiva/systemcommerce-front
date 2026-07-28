import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  Supplier,
  SupplierListParams,
  SupplierPayload,
  SupplierStatusHistoryEntry,
} from '@/suppliers/types';

export const suppliersApi = {
  list(params: SupplierListParams = {}) {
    return http.get<PageResponse<Supplier>>('/api/v1/suppliers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        code: params.code || undefined,
        name: params.name || undefined,
        document: params.document || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}`);
  },

  create(payload: SupplierPayload) {
    return http.post<ApiResponse<Supplier>>('/api/v1/suppliers', payload);
  },

  update(id: string, payload: SupplierPayload) {
    return http.put<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}/inactivate`);
  },

  block(id: string, reason: string) {
    return http.patch<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}/block`, { reason });
  },

  unblock(id: string) {
    return http.patch<ApiResponse<Supplier>>(`/api/v1/suppliers/${id}/unblock`);
  },

  delete(id: string) {
    return http.delete(`/api/v1/suppliers/${id}`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<SupplierStatusHistoryEntry[]>>(`/api/v1/suppliers/${id}/status-history`);
  },
};
