import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type SaleCancellationStatus =
  | 'REQUESTED'
  | 'AUTHORIZED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'PARTIALLY_FAILED'
  | 'FAILED';

export type CancellationRefund = {
  id: string;
  paymentId: string;
  status: string;
  amount: number;
  failureReason?: string | null;
};

export type SaleCancellation = {
  id: string;
  saleId: string;
  saleNumber: string;
  saleStatus: string;
  status: SaleCancellationStatus;
  reason: string;
  requestedById: string;
  requestedByName?: string | null;
  authorizedById?: string | null;
  authorizedByName?: string | null;
  executedById?: string | null;
  executedByName?: string | null;
  requestedAt: string;
  authorizedAt?: string | null;
  executedAt?: string | null;
  decisionNotes?: string | null;
  failureDetail?: string | null;
  refunds: CancellationRefund[];
  version: number;
};

export const posCancellationsApi = {
  request(payload: { saleId: string; reason: string }, idempotencyKey?: string) {
    const key = idempotencyKey ?? createIdempotencyKey('cancel-request');
    return http.post<ApiResponse<SaleCancellation>>('/api/v1/pos/cancellations', payload, {
      headers: idempotencyHeaders(key),
    });
  },

  authorize(id: string, decisionNotes?: string | null, idempotencyKey?: string) {
    return http.post<ApiResponse<SaleCancellation>>(
      `/api/v1/pos/cancellations/${id}/authorize`,
      { decisionNotes: decisionNotes ?? null },
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cancel-auth')) },
    );
  },

  execute(id: string, idempotencyKey?: string) {
    return http.post<ApiResponse<SaleCancellation>>(
      `/api/v1/pos/cancellations/${id}/execute`,
      {},
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('cancel-exec')) },
    );
  },

  getById(id: string) {
    return http.get<ApiResponse<SaleCancellation>>(`/api/v1/pos/cancellations/${id}`);
  },

  list(params: { saleId?: string; status?: string; size?: number } = {}) {
    return http.get<PageResponse<SaleCancellation>>('/api/v1/pos/cancellations', {
      params: {
        saleId: params.saleId || undefined,
        status: params.status || undefined,
        size: params.size ?? 20,
      },
    });
  },
};
