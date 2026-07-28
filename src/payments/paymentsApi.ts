import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';
import type {
  Payment,
  PaymentCancelPayload,
  PaymentCreatePayload,
  PaymentStatusHistory,
  SaleChange,
  SaleFinancialSummary,
  SalePaymentBalance,
} from '@/payments/types';

export const paymentsApi = {
  register(payload: PaymentCreatePayload) {
    return http.post<ApiResponse<Payment>>('/api/v1/payments', payload);
  },

  getById(id: string) {
    return http.get<ApiResponse<Payment>>(`/api/v1/payments/${id}`);
  },

  statusHistory(id: string) {
    return http.get<ApiResponse<PaymentStatusHistory[]>>(`/api/v1/payments/${id}/status-history`);
  },

  confirm(id: string) {
    return http.post<ApiResponse<Payment>>(`/api/v1/payments/${id}/confirm`);
  },

  cancel(id: string, payload: PaymentCancelPayload) {
    return http.post<ApiResponse<Payment>>(`/api/v1/payments/${id}/cancel`, payload);
  },

  listBySale(saleId: string) {
    return http.get<ApiResponse<Payment[]>>(`/api/v1/payments/by-sale/${saleId}`);
  },

  balance(saleId: string) {
    return http.get<ApiResponse<SalePaymentBalance>>(`/api/v1/payments/by-sale/${saleId}/balance`);
  },

  change(saleId: string, tenderedAmount: number) {
    return http.get<ApiResponse<SaleChange>>(`/api/v1/payments/by-sale/${saleId}/change`, {
      params: { tenderedAmount },
    });
  },

  summary(saleId: string) {
    return http.get<ApiResponse<SaleFinancialSummary>>(
      `/api/v1/payments/by-sale/${saleId}/summary`,
    );
  },
};
