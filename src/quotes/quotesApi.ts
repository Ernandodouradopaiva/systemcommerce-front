import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type { SalesOrder } from '@/salesOrders/types';
import type {
  Quote,
  QuoteAcceptance,
  QuoteAcceptancePayload,
  QuoteConversionDashboard,
  QuoteConversionPayload,
  QuoteCreatePayload,
  QuoteListParams,
  QuotePdfData,
  QuoteRevision,
  QuoteStatusHistory,
  QuoteUpdatePayload,
} from '@/quotes/types';

export const quotesApi = {
  list(params: QuoteListParams = {}) {
    return http.get<PageResponse<Quote>>('/api/v1/quotes', {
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
    return http.get<ApiResponse<Quote>>(`/api/v1/quotes/${id}`);
  },

  create(payload: QuoteCreatePayload) {
    return http.post<ApiResponse<Quote>>('/api/v1/quotes', payload);
  },

  update(id: string, payload: QuoteUpdatePayload) {
    return http.put<ApiResponse<Quote>>(`/api/v1/quotes/${id}`, payload);
  },

  cancel(id: string, notes?: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/cancel`, notes ? { notes } : {});
  },

  duplicate(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/duplicate`);
  },

  convert(id: string, payload?: QuoteConversionPayload) {
    return http.post<ApiResponse<SalesOrder>>(`/api/v1/quotes/${id}/convert`, payload ?? {});
  },

  approve(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/approve`);
  },

  reject(id: string, notes?: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/reject`, notes ? { notes } : {});
  },

  send(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/send`);
  },

  markUnderReview(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/under-review`);
  },

  markViewed(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/viewed`);
  },

  markNegotiating(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/negotiating`);
  },

  expire(id: string) {
    return http.post<ApiResponse<Quote>>(`/api/v1/quotes/${id}/expire`);
  },

  printData(id: string) {
    return http.get<ApiResponse<Quote>>(`/api/v1/quotes/${id}/print-data`);
  },

  pdfData(id: string) {
    return http.get<ApiResponse<QuotePdfData>>(`/api/v1/quotes/${id}/pdf-data`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<QuoteStatusHistory[]>>(`/api/v1/quotes/${id}/status-history`);
  },

  revisions(id: string) {
    return http.get<ApiResponse<QuoteRevision[]>>(`/api/v1/quotes/${id}/revisions`);
  },

  acceptances(id: string) {
    return http.get<ApiResponse<QuoteAcceptance[]>>(`/api/v1/quotes/${id}/acceptances`);
  },

  registerAcceptance(id: string, payload: QuoteAcceptancePayload) {
    return http.post<ApiResponse<QuoteAcceptance>>(`/api/v1/quotes/${id}/acceptances`, payload);
  },

  conversionDashboard(storeId?: string) {
    return http.get<ApiResponse<QuoteConversionDashboard>>('/api/v1/quotes/conversion-dashboard', {
      params: { storeId: storeId || undefined },
    });
  },
};
