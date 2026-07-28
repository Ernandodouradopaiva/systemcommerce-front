import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type BiRefreshLog = {
  id: string;
  objectName: string;
  refreshType: string;
  startedAt: string;
  finishedAt: string | null;
  status: string;
  rowsAffected: number | null;
  errorMessage: string | null;
};

export const analyticsApi = {
  refreshLog() {
    return http.get<ApiResponse<BiRefreshLog[]>>('/api/v1/analytics/refresh-log');
  },
  refresh(objectName?: string) {
    return http.post<ApiResponse<BiRefreshLog[]>>('/api/v1/analytics/refresh', null, {
      params: objectName ? { objectName } : undefined,
    });
  },
  salesDaily(params: { organizationId?: string; storeId?: string; days?: number } = {}) {
    return http.get<ApiResponse<Record<string, unknown>[]>>('/api/v1/analytics/sales-daily', {
      params,
    });
  },
};
