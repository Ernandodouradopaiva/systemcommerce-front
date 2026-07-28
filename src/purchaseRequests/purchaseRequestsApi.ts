import { http } from '@/services/http';
import type { PurchaseQuotation } from '@/purchaseQuotations/types';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  PurchaseRequest,
  PurchaseRequestConvertPayload,
  PurchaseRequestCreatePayload,
  PurchaseRequestListParams,
  PurchaseRequestPartialApprovalPayload,
  PurchaseRequestStatusHistory,
  PurchaseRequestUpdatePayload,
} from '@/purchaseRequests/types';

export const purchaseRequestsApi = {
  list(params: PurchaseRequestListParams = {}) {
    return http.get<PageResponse<PurchaseRequest>>('/api/v1/purchase-requests', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        status: params.status || undefined,
        storeId: params.storeId || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}`);
  },

  printData(id: string) {
    return http.get<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/print-data`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<PurchaseRequestStatusHistory[]>>(
      `/api/v1/purchase-requests/${id}/status-history`,
    );
  },

  create(payload: PurchaseRequestCreatePayload) {
    return http.post<ApiResponse<PurchaseRequest>>('/api/v1/purchase-requests', payload);
  },

  update(id: string, payload: PurchaseRequestUpdatePayload) {
    return http.put<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}`, payload);
  },

  submit(id: string) {
    return http.post<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/submit`);
  },

  analyze(id: string) {
    return http.post<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/analyze`);
  },

  approve(id: string) {
    return http.post<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/approve`);
  },

  partiallyApprove(id: string, payload: PurchaseRequestPartialApprovalPayload) {
    return http.post<ApiResponse<PurchaseRequest>>(
      `/api/v1/purchase-requests/${id}/partially-approve`,
      payload,
    );
  },

  reject(id: string, reason: string) {
    return http.post<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/reject`, {
      reason,
    });
  },

  cancel(id: string, reason: string) {
    return http.post<ApiResponse<PurchaseRequest>>(`/api/v1/purchase-requests/${id}/cancel`, {
      reason,
    });
  },

  convertToQuotation(id: string, payload: PurchaseRequestConvertPayload = {}) {
    return http.post<ApiResponse<PurchaseQuotation>>(
      `/api/v1/purchase-requests/${id}/convert-to-quotation`,
      payload,
    );
  },
};
