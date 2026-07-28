import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  PurchaseOrder,
  PurchaseOrderCreatePayload,
  PurchaseOrderListParams,
  PurchaseOrderStatusHistory,
  PurchaseOrderUpdatePayload,
} from '@/purchaseOrders/types';

export const purchaseOrdersApi = {
  list(params: PurchaseOrderListParams = {}) {
    return http.get<PageResponse<PurchaseOrder>>('/api/v1/purchase-orders', {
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
    return http.get<ApiResponse<PurchaseOrder>>(`/api/v1/purchase-orders/${id}`);
  },

  printData(id: string) {
    return http.get<ApiResponse<PurchaseOrder>>(`/api/v1/purchase-orders/${id}/print-data`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<PurchaseOrderStatusHistory[]>>(
      `/api/v1/purchase-orders/${id}/status-history`,
    );
  },

  create(payload: PurchaseOrderCreatePayload) {
    return http.post<ApiResponse<PurchaseOrder>>('/api/v1/purchase-orders', payload);
  },

  update(id: string, payload: PurchaseOrderUpdatePayload) {
    return http.put<ApiResponse<PurchaseOrder>>(`/api/v1/purchase-orders/${id}`, payload);
  },

  send(id: string) {
    return http.post<ApiResponse<PurchaseOrder>>(`/api/v1/purchase-orders/${id}/send`);
  },

  approve(id: string) {
    return http.post<ApiResponse<PurchaseOrder>>(`/api/v1/purchase-orders/${id}/approve`);
  },

  cancel(id: string, notes?: string) {
    return http.post<ApiResponse<PurchaseOrder>>(
      `/api/v1/purchase-orders/${id}/cancel`,
      notes ? { notes } : {},
    );
  },
};
