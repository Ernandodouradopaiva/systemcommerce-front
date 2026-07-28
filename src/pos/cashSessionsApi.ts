import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import type {
  CashClosingReceipt,
  CashConference,
  CashConferenceRequest,
  CashReconciliation,
  CashSession,
  CashSessionSummary,
  PaymentMethodTotal,
} from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export const cashSessionsApi = {
  open(
    payload: { terminalId: string; openingAmount: number; openingNotes?: string | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<CashSession>>(
      '/api/v1/cash-sessions/open',
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cash-open')) },
    );
  },

  getCurrent(terminalId: string) {
    return http.get<ApiResponse<CashSession>>('/api/v1/cash-sessions/current', {
      params: { terminalId },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<CashSession>>(`/api/v1/cash-sessions/${id}`);
  },

  list(params: { terminalId?: string; status?: string; size?: number } = {}) {
    return http.get<PageResponse<CashSession>>('/api/v1/cash-sessions', {
      params: {
        terminalId: params.terminalId || undefined,
        status: params.status || undefined,
        size: params.size ?? 20,
      },
    });
  },

  startClosing(id: string, idempotencyKey?: string) {
    return http.post<ApiResponse<CashSession>>(
      `/api/v1/cash-sessions/${id}/start-closing`,
      {},
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cash-start-closing')) },
    );
  },

  reconciliation(id: string) {
    return http.get<ApiResponse<CashReconciliation>>(`/api/v1/cash-sessions/${id}/reconciliation`);
  },

  summary(id: string) {
    return http.get<ApiResponse<CashSessionSummary>>(`/api/v1/cash-sessions/${id}/summary`);
  },

  expectedByMethod(id: string) {
    return http.get<ApiResponse<PaymentMethodTotal[]>>(
      `/api/v1/cash-sessions/${id}/expected-by-method`,
    );
  },

  conference(id: string, payload: CashConferenceRequest, idempotencyKey?: string) {
    return http.post<ApiResponse<CashConference>>(
      `/api/v1/cash-sessions/${id}/conference`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cash-conference')) },
    );
  },

  close(
    id: string,
    payload: {
      countedAmount: number;
      closingNotes?: string | null;
      countedByMethod?: CashConferenceRequest['countedByMethod'];
    },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<CashSession>>(
      `/api/v1/cash-sessions/${id}/close`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cash-close')) },
    );
  },

  closingReceipt(id: string) {
    return http.get<ApiResponse<CashClosingReceipt>>(`/api/v1/cash-sessions/${id}/closing-receipt`);
  },

  cancel(id: string, reason?: string | null, idempotencyKey?: string) {
    return http.post<ApiResponse<CashSession>>(
      `/api/v1/cash-sessions/${id}/cancel`,
      { reason: reason ?? null },
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cash-cancel')) },
    );
  },
};
