import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type PurchaseSuggestionItem = {
  id: string | null;
  productId: string;
  productSku: string;
  productName: string;
  supplierId: string | null;
  onHandQty: number;
  availableQty: number;
  inTransitQty: number;
  openPoQty: number;
  avgDailyConsumption: number;
  coverageDays: number | null;
  reorderPoint: number;
  maxStock: number | null;
  suggestedQty: number;
  confidenceLevel: number;
  justification: string;
};

export type PurchaseSuggestion = {
  id: string | null;
  executionId: string;
  storeId: string;
  warehouseId: string;
  supplierId: string | null;
  status: string;
  totalItems: number;
  totalSuggestedQty: number;
  createdAt: string;
  items: PurchaseSuggestionItem[];
};

export type PurchaseSuggestionRunPayload = {
  organizationId: string;
  storeId: string;
  warehouseId: string;
  executionType?: 'FULL' | 'SIMULATION';
  lookbackDays?: number;
};

export const purchaseSuggestionsApi = {
  list(params: { storeId?: string; page?: number; size?: number } = {}) {
    return http.get<PageResponse<PurchaseSuggestion>>('/api/v1/purchase-suggestions', {
      params,
    });
  },
  getById(id: string) {
    return http.get<ApiResponse<PurchaseSuggestion>>(`/api/v1/purchase-suggestions/${id}`);
  },
  run(payload: PurchaseSuggestionRunPayload) {
    return http.post<ApiResponse<PurchaseSuggestion>>('/api/v1/purchase-suggestions/run', payload);
  },
  convertToRequest(id: string) {
    return http.post<ApiResponse<{ requestNumber: string }>>(
      `/api/v1/purchase-suggestions/${id}/convert-to-request`,
    );
  },
  discard(id: string) {
    return http.post<ApiResponse<PurchaseSuggestion>>(`/api/v1/purchase-suggestions/${id}/discard`);
  },
};
