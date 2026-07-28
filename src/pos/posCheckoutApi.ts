import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import type {
  PosFinalizeResult,
  PosFinalizeStatus,
  PosPayment,
  PosPaymentMethodCode,
  SaleChange,
  SalePaymentBalance,
} from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type PosPaymentMethod = PosPaymentMethodCode;

export type PosPaymentAddPayload = {
  method: PosPaymentMethod;
  amount: number;
  tenderedAmount?: number | null;
  installments?: number | null;
  externalReference?: string | null;
  notes?: string | null;
  authorizationCode?: string | null;
  nsu?: string | null;
  cardBrand?: string | null;
  acquirer?: string | null;
  confirmImmediately?: boolean | null;
};

export const posCheckoutApi = {
  addPayment(saleId: string, payload: PosPaymentAddPayload, idempotencyKey?: string) {
    const key = idempotencyKey ?? createIdempotencyKey('payment');
    return http.post<ApiResponse<PosPayment>>(
      `/api/v1/pos/sales/${saleId}/payments`,
      payload,
      { headers: idempotencyHeaders(key) },
    );
  },

  listPayments(saleId: string) {
    return http.get<ApiResponse<PosPayment[]>>(`/api/v1/pos/sales/${saleId}/payments`);
  },

  removePayment(saleId: string, paymentId: string, idempotencyKey?: string) {
    return http.delete<ApiResponse<PosPayment>>(
      `/api/v1/pos/sales/${saleId}/payments/${paymentId}`,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('payment-remove')) },
    );
  },

  confirmPayment(saleId: string, paymentId: string, idempotencyKey?: string) {
    return http.post<ApiResponse<PosPayment>>(
      `/api/v1/pos/sales/${saleId}/payments/${paymentId}/confirm`,
      {},
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('payment-confirm')) },
    );
  },

  refusePayment(saleId: string, paymentId: string, reason: string, idempotencyKey?: string) {
    return http.post<ApiResponse<PosPayment>>(
      `/api/v1/pos/sales/${saleId}/payments/${paymentId}/refuse`,
      { reason },
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('payment-refuse')) },
    );
  },

  balance(saleId: string) {
    return http.get<ApiResponse<SalePaymentBalance>>(`/api/v1/pos/sales/${saleId}/payments/balance`);
  },

  change(saleId: string, tenderedAmount: number) {
    return http.get<ApiResponse<SaleChange>>(`/api/v1/pos/sales/${saleId}/payments/change`, {
      params: { tenderedAmount },
    });
  },

  finalize(saleId: string, idempotencyKey?: string) {
    return http.post<ApiResponse<PosFinalizeResult>>(
      `/api/v1/pos/sales/${saleId}/finalize`,
      {},
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('finalize')) },
    );
  },

  finalizeStatus(saleId: string) {
    return http.get<ApiResponse<PosFinalizeStatus>>(`/api/v1/pos/sales/${saleId}/finalize-status`);
  },
};
