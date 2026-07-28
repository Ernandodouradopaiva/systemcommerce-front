import type {
  Seller,
  SellerDiscountLimit,
  SellerEnablePayload,
  SellerListParams,
  SellerStoreAssignment,
  SellerStoreAuthorizePayload,
  SellerUpdatePayload,
} from '@/sellers/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export const sellersApi = {
  list(params: SellerListParams = {}) {
    return http.get<PageResponse<Seller>>('/api/v1/sellers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        organizationId: params.organizationId || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  listByStore(storeId: string) {
    return http.get<ApiResponse<Seller[]>>(`/api/v1/sellers/by-store/${storeId}`);
  },

  getById(id: string) {
    return http.get<ApiResponse<Seller>>(`/api/v1/sellers/${id}`);
  },

  enable(payload: SellerEnablePayload) {
    return http.post<ApiResponse<Seller>>('/api/v1/sellers/enable', payload);
  },

  disable(id: string) {
    return http.post<ApiResponse<Seller>>(`/api/v1/sellers/${id}/disable`);
  },

  update(id: string, payload: SellerUpdatePayload) {
    return http.put<ApiResponse<Seller>>(`/api/v1/sellers/${id}`, payload);
  },

  listAllowedStores(id: string) {
    return http.get<ApiResponse<SellerStoreAssignment[]>>(`/api/v1/sellers/${id}/stores`);
  },

  listStoreHistory(id: string) {
    return http.get<ApiResponse<SellerStoreAssignment[]>>(`/api/v1/sellers/${id}/stores/history`);
  },

  authorizeStore(id: string, payload: SellerStoreAuthorizePayload) {
    return http.post<ApiResponse<SellerStoreAssignment>>(`/api/v1/sellers/${id}/stores`, payload);
  },

  revokeStoreAuthorization(id: string, assignmentId: string) {
    return http.post<ApiResponse<SellerStoreAssignment>>(
      `/api/v1/sellers/${id}/stores/${assignmentId}/revoke`,
    );
  },

  getDiscountLimit(id: string, storeId?: string) {
    return http.get<ApiResponse<SellerDiscountLimit>>(`/api/v1/sellers/${id}/discount-limit`, {
      params: { storeId: storeId || undefined },
    });
  },
};
