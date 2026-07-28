import { http } from '@/services/http';
import type { PurchaseOrder } from '@/purchaseOrders/types';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  GeneratePurchaseOrdersPayload,
  InviteSuppliersPayload,
  PurchaseQuotation,
  PurchaseQuotationCreatePayload,
  PurchaseQuotationListParams,
  PurchaseQuotationStatusHistory,
  QuotationComparison,
  SelectQuotationItemsPayload,
  SupplierQuotationResponsePayload,
} from '@/purchaseQuotations/types';

export const purchaseQuotationsApi = {
  list(params: PurchaseQuotationListParams = {}) {
    return http.get<PageResponse<PurchaseQuotation>>('/api/v1/purchase-quotations', {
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
    return http.get<ApiResponse<PurchaseQuotation>>(`/api/v1/purchase-quotations/${id}`);
  },

  printData(id: string) {
    return http.get<ApiResponse<PurchaseQuotation>>(`/api/v1/purchase-quotations/${id}/print-data`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<PurchaseQuotationStatusHistory[]>>(
      `/api/v1/purchase-quotations/${id}/status-history`,
    );
  },

  comparison(id: string) {
    return http.get<ApiResponse<QuotationComparison>>(`/api/v1/purchase-quotations/${id}/comparison`);
  },

  create(payload: PurchaseQuotationCreatePayload) {
    return http.post<ApiResponse<PurchaseQuotation>>('/api/v1/purchase-quotations', payload);
  },

  inviteSuppliers(id: string, payload: InviteSuppliersPayload) {
    return http.post<ApiResponse<PurchaseQuotation>>(
      `/api/v1/purchase-quotations/${id}/invite-suppliers`,
      payload,
    );
  },

  send(id: string) {
    return http.post<ApiResponse<PurchaseQuotation>>(`/api/v1/purchase-quotations/${id}/send`);
  },

  registerResponse(id: string, supplierId: string, payload: SupplierQuotationResponsePayload) {
    return http.post<ApiResponse<PurchaseQuotation>>(
      `/api/v1/purchase-quotations/${id}/suppliers/${supplierId}/register-response`,
      payload,
    );
  },

  selectItems(id: string, payload: SelectQuotationItemsPayload) {
    return http.post<ApiResponse<PurchaseQuotation>>(
      `/api/v1/purchase-quotations/${id}/select-items`,
      payload,
    );
  },

  generatePurchaseOrders(id: string, payload: GeneratePurchaseOrdersPayload) {
    return http.post<ApiResponse<PurchaseOrder[]>>(
      `/api/v1/purchase-quotations/${id}/generate-purchase-orders`,
      payload,
    );
  },

  close(id: string) {
    return http.post<ApiResponse<PurchaseQuotation>>(`/api/v1/purchase-quotations/${id}/close`);
  },

  cancel(id: string, reason?: string) {
    return http.post<ApiResponse<PurchaseQuotation>>(
      `/api/v1/purchase-quotations/${id}/cancel`,
      reason ? { reason } : {},
    );
  },
};
