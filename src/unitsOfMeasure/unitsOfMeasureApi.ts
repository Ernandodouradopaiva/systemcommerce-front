import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type UnitOfMeasure = {
  id: string;
  code: string;
  name: string;
  symbol?: string | null;
  precisionScale?: number;
  status: 'ACTIVE' | 'INACTIVE';
  systemUnit?: boolean;
};

export const unitsOfMeasureApi = {
  list(params: { page?: number; size?: number; search?: string; status?: string } = {}) {
    return http.get<PageResponse<UnitOfMeasure>>('/api/v1/units-of-measure', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 50,
        search: params.search || undefined,
        status: params.status || undefined,
      },
    });
  },
  create(payload: { code: string; name: string; symbol?: string; precisionScale?: number }) {
    return http.post<ApiResponse<UnitOfMeasure>>('/api/v1/units-of-measure', payload);
  },
};
