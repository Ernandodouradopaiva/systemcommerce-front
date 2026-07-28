import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import type {
  CashMovement,
  CashMovementReason,
  CashMovementTypeSummary,
  CashPhysicalBalance,
} from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export const cashMovementsApi = {
  supply(
    payload: {
      cashSessionId: string;
      amount: number;
      reasonId: string;
      description?: string | null;
      notes?: string | null;
    },
    idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? createIdempotencyKey('supply');
    return http.post<ApiResponse<CashMovement>>('/api/v1/cash-movements/supply', payload, {
      headers: idempotencyHeaders(key),
    });
  },

  withdrawal(
    payload: {
      cashSessionId: string;
      amount: number;
      reasonId: string;
      description?: string | null;
      notes?: string | null;
      authorizedById?: string | null;
    },
    idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? createIdempotencyKey('withdrawal');
    return http.post<ApiResponse<CashMovement>>('/api/v1/cash-movements/withdrawal', payload, {
      headers: idempotencyHeaders(key),
    });
  },

  list(cashSessionId: string, page = 0, size = 50) {
    return http.get<PageResponse<CashMovement>>('/api/v1/cash-movements', {
      params: { cashSessionId, page, size },
    });
  },

  physicalBalance(cashSessionId: string) {
    return http.get<ApiResponse<CashPhysicalBalance>>('/api/v1/cash-movements/physical-balance', {
      params: { cashSessionId },
    });
  },

  summaryByType(cashSessionId: string) {
    return http.get<ApiResponse<CashMovementTypeSummary>>('/api/v1/cash-movements/summary-by-type', {
      params: { cashSessionId },
    });
  },

  reasons(appliesTo?: 'SUPPLY' | 'WITHDRAWAL' | 'BOTH') {
    return http.get<ApiResponse<CashMovementReason[]>>('/api/v1/cash-movements/reasons', {
      params: appliesTo ? { appliesTo } : undefined,
    });
  },

  reverse(movementId: string, description?: string | null, idempotencyKey?: string) {
    const key = idempotencyKey ?? createIdempotencyKey('cash-reverse');
    return http.post<ApiResponse<CashMovement>>(
      `/api/v1/cash-movements/${movementId}/reverse`,
      { description: description ?? null },
      { headers: idempotencyHeaders(key) },
    );
  },
};
