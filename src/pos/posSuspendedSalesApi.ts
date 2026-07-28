import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import type { PosSale } from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type SuspendedSale = {
  id: string;
  saleNumber: string;
  storeId?: string | null;
  storeCode?: string | null;
  storeName?: string | null;
  terminalId?: string | null;
  terminalCode?: string | null;
  terminalNumber?: number | null;
  operatorId?: string | null;
  operatorName?: string | null;
  suspendedById?: string | null;
  suspendedByName?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  totalAmount: number;
  itemCount: number;
  suspendedAt?: string | null;
  suspendExpiresAt?: string | null;
  expired: boolean;
  remainingSeconds?: number | null;
  suspendReason?: string | null;
  editLockOwnerId?: string | null;
  editLockOwnerName?: string | null;
  locked: boolean;
  lockedByOther: boolean;
  version: number;
};

export type SuspendedSaleExpiration = {
  saleId: string;
  saleNumber: string;
  suspendedAt?: string | null;
  suspendExpiresAt?: string | null;
  expired: boolean;
  remainingSeconds?: number | null;
  message: string;
};

export const posSuspendedSalesApi = {
  list(params?: {
    storeId?: string;
    saleNumber?: string;
    customerId?: string;
    customerQuery?: string;
    includeExpired?: boolean;
    page?: number;
    size?: number;
    sort?: string;
  }) {
    return http.get<PageResponse<SuspendedSale>>('/api/v1/pos/suspended-sales', { params });
  },

  byNumber(saleNumber: string, storeId?: string) {
    return http.get<PageResponse<SuspendedSale>>('/api/v1/pos/suspended-sales/by-number', {
      params: { saleNumber, storeId },
    });
  },

  byCustomer(params: { customerId?: string; q?: string; storeId?: string }) {
    return http.get<PageResponse<SuspendedSale>>('/api/v1/pos/suspended-sales/by-customer', {
      params,
    });
  },

  get(id: string) {
    return http.get<ApiResponse<SuspendedSale>>(`/api/v1/pos/suspended-sales/${id}`);
  },

  expiration(id: string) {
    return http.get<ApiResponse<SuspendedSaleExpiration>>(
      `/api/v1/pos/suspended-sales/${id}/expiration`,
    );
  },

  resume(
    id: string,
    payload: { cashSessionId: string; expectedVersion?: number | null; assumeOwnership?: boolean },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/suspended-sales/${id}/resume`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('resume-susp')) },
    );
  },

  claim(
    id: string,
    payload: { cashSessionId: string; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/suspended-sales/${id}/claim`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('claim-susp')) },
    );
  },

  releaseLock(id: string, idempotencyKey?: string) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/suspended-sales/${id}/release-lock`,
      {},
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('release-lock')) },
    );
  },

  discard(
    id: string,
    payload: { cashSessionId: string; reason: string; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/suspended-sales/${id}/discard`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('discard-susp')) },
    );
  },
};
