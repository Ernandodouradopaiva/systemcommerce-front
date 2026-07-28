import { http } from '@/services/http';

import type { ApiResponse, PageResponse } from '@/types/api';

import type { StoreProduct } from '@/storeProducts/types';

import type {

  Sale,

  SaleCancelPayload,

  SaleCreatePayload,

  SaleCustomerPayload,

  SaleDiscountPayload,

  SaleFreightPayload,

  SaleItemPayload,

  SaleListParams,

  SaleSellerPayload,

  SaleStatusHistory,

  SaleWarehouse,

  Seller,

} from '@/sales/types';



export const salesApi = {

  list(params: SaleListParams = {}) {

    const endpoint = params.consolidated ? '/api/v1/sales/consolidated' : '/api/v1/sales';

    return http.get<PageResponse<Sale>>(endpoint, {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 20,

        storeId: params.consolidated ? undefined : params.storeId || undefined,

        status: params.status || undefined,

        channel: params.channel || undefined,

        customerId: params.customerId || undefined,

        sellerId: params.sellerProfileId || params.sellerId || undefined,

        saleNumber: params.saleNumber || undefined,

        from: params.from || undefined,

        to: params.to || undefined,

        search: params.search || undefined,

      },

    });

  },



  getById(id: string) {

    return http.get<ApiResponse<Sale>>(`/api/v1/sales/${id}`);

  },



  statusHistory(id: string) {

    return http.get<ApiResponse<SaleStatusHistory[]>>(`/api/v1/sales/${id}/status-history`);

  },



  listAuthorizedSellers(storeId: string) {

    return http.get<ApiResponse<Seller[]>>(`/api/v1/sales/stores/${storeId}/sellers`);

  },



  listValidWarehouses(storeId: string, params: { page?: number; size?: number } = {}) {

    return http.get<PageResponse<SaleWarehouse>>(`/api/v1/sales/stores/${storeId}/warehouses`, {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 50,

      },

    });

  },



  listStoreProducts(storeId: string, params: { page?: number; size?: number; search?: string } = {}) {

    return http.get<PageResponse<StoreProduct>>(`/api/v1/sales/stores/${storeId}/products`, {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 20,

      },

    });

  },



  createDraft(payload: SaleCreatePayload) {

    return http.post<ApiResponse<Sale>>('/api/v1/sales', payload);

  },



  selectSeller(id: string, payload: SaleSellerPayload) {

    return http.post<ApiResponse<Sale>>(`/api/v1/sales/${id}/seller`, payload);

  },



  setCustomer(id: string, payload: SaleCustomerPayload) {

    return http.patch<ApiResponse<Sale>>(`/api/v1/sales/${id}/customer`, payload);

  },



  applyDiscount(id: string, payload: SaleDiscountPayload) {

    return http.patch<ApiResponse<Sale>>(`/api/v1/sales/${id}/discount`, payload);

  },



  applyFreight(id: string, payload: SaleFreightPayload) {

    return http.patch<ApiResponse<Sale>>(`/api/v1/sales/${id}/freight`, payload);

  },



  addItem(id: string, payload: SaleItemPayload) {

    return http.post<ApiResponse<Sale>>(`/api/v1/sales/${id}/items`, payload);

  },



  updateItem(id: string, itemId: string, payload: SaleItemPayload) {

    return http.put<ApiResponse<Sale>>(`/api/v1/sales/${id}/items/${itemId}`, payload);

  },



  removeItem(id: string, itemId: string) {

    return http.delete<ApiResponse<Sale>>(`/api/v1/sales/${id}/items/${itemId}`);

  },



  confirm(id: string) {

    return http.post<ApiResponse<Sale>>(`/api/v1/sales/${id}/confirm`);

  },



  cancel(id: string, payload: SaleCancelPayload) {

    return http.post<ApiResponse<Sale>>(`/api/v1/sales/${id}/cancel`, payload);

  },

};


