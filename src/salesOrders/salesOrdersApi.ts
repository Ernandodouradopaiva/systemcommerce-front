import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  GeneratedSale,
  SalesOrder,
  SalesOrderBillingHistoryEntry,
  SalesOrderCreatePayload,
  SalesOrderListParams,
  SalesOrderUpdatePayload,
} from '@/salesOrders/types';

export const salesOrdersApi = {
  list(params: SalesOrderListParams = {}) {
    return http.get<PageResponse<SalesOrder>>('/api/v1/sales-orders', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        status: params.status || undefined,
        storeId: params.storeId || undefined,
        customerId: params.customerId || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}`);
  },

  create(payload: SalesOrderCreatePayload) {
    return http.post<ApiResponse<SalesOrder>>('/api/v1/sales-orders', payload);
  },

  update(id: string, payload: SalesOrderUpdatePayload) {
    return http.put<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}`, payload);
  },

  submitApproval(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/submit-approval`);
  },

  approve(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/approve`);
  },

  startPicking(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/start-picking`);
  },

  markPicked(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/mark-picked`);
  },

  invoice(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/invoice`);
  },

  deliver(id: string) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/sales-orders/${id}/deliver`);
  },

  cancel(id: string, notes?: string) {
    return http.post<ApiResponse<SalesOrder>>(
      `/api/v1/sales-orders/${id}/cancel`,
      notes ? { notes } : {},
    );
  },

  generateSale(id: string) {
    return http.post<ApiResponse<GeneratedSale>>(`/api/v1/sales-orders/${id}/generate-sale`);
  },

  billingHistory(id: string) {
    return http.get<ApiResponse<SalesOrderBillingHistoryEntry[]>>(
      `/api/v1/sales-orders/${id}/billing-history`,
    );
  },
};
