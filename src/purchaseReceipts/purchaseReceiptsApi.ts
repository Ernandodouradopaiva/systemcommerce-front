import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  GoodsReceiptCreatePayload,
  GoodsReceiptInspectionPayload,
  PurchaseReceipt,
  PurchaseReceiptCreatePayload,
  PurchaseReceiptListParams,
  PurchaseReceiptStatusHistory,
} from '@/purchaseReceipts/types';

export const purchaseReceiptsApi = {
  list(params: PurchaseReceiptListParams = {}) {
    return http.get<PageResponse<PurchaseReceipt>>('/api/v1/purchase-receipts', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        storeId: params.storeId || undefined,
        purchaseOrderId: params.purchaseOrderId || undefined,
        supplierId: params.supplierId || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<PurchaseReceipt>>(`/api/v1/purchase-receipts/${id}`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<PurchaseReceiptStatusHistory[]>>(
      `/api/v1/purchase-receipts/${id}/status-history`,
    );
  },

  createDraft(payload: GoodsReceiptCreatePayload) {
    return http.post<ApiResponse<PurchaseReceipt>>('/api/v1/purchase-receipts', payload);
  },

  /** Atalho legado: cria + aceita + posta em estoque em uma chamada. */
  createAndConfirm(payload: PurchaseReceiptCreatePayload) {
    return http.post<ApiResponse<PurchaseReceipt>>('/api/v1/purchase-receipts/confirm', payload);
  },

  inspect(id: string, payload: GoodsReceiptInspectionPayload) {
    return http.post<ApiResponse<PurchaseReceipt>>(
      `/api/v1/purchase-receipts/${id}/inspect`,
      payload,
    );
  },

  accept(id: string) {
    return http.post<ApiResponse<PurchaseReceipt>>(`/api/v1/purchase-receipts/${id}/accept`);
  },

  postToInventory(id: string, idempotencyKey: string) {
    return http.post<ApiResponse<PurchaseReceipt>>(
      `/api/v1/purchase-receipts/${id}/post-to-inventory`,
      undefined,
      { headers: { 'Idempotency-Key': idempotencyKey } },
    );
  },

  reject(id: string, reason: string) {
    return http.post<ApiResponse<PurchaseReceipt>>(`/api/v1/purchase-receipts/${id}/reject`, {
      reason,
    });
  },

  cancel(id: string, reason?: string) {
    return http.post<ApiResponse<PurchaseReceipt>>(
      `/api/v1/purchase-receipts/${id}/cancel`,
      reason ? { reason } : {},
    );
  },
};
