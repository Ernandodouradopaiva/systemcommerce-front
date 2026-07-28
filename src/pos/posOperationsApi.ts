import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type PosOperationLookup = {
  idempotencyKey: string;
  found: boolean;
  operationType?: string | null;
  outcome?: string | null;
  saleId?: string | null;
  saleNumber?: string | null;
  saleStatus?: string | null;
  saleVersion?: number | null;
  paymentId?: string | null;
  paymentStatus?: string | null;
  paymentMethod?: string | null;
  paymentAmount?: number | null;
  entityId?: string | null;
  entityName?: string | null;
  message?: string | null;
};

export const posOperationsApi = {
  byIdempotencyKey(key: string) {
    return http.get<ApiResponse<PosOperationLookup>>('/api/v1/pos/operations/by-idempotency-key', {
      params: { key },
    });
  },
};
