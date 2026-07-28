import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type Carrier = {
  id: string;
  code: string;
  legalName: string;
  tradeName?: string | null;
  document: string;
  status: 'ACTIVE' | 'INACTIVE';
};

export const carriersApi = {
  list(params: { page?: number; size?: number; search?: string; status?: string } = {}) {
    return http.get<PageResponse<Carrier>>('/api/v1/carriers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        search: params.search || undefined,
        status: params.status || undefined,
      },
    });
  },
  create(payload: {
    code: string;
    legalName: string;
    document: string;
    tradeName?: string;
  }) {
    return http.post<ApiResponse<Carrier>>('/api/v1/carriers', payload);
  },
  calculateFreight(payload: Record<string, unknown>) {
    return http.post<ApiResponse<{ calculatedAmount: number; source: string }>>(
      '/api/v1/freight-quotations/calculate',
      payload,
    );
  },
};
