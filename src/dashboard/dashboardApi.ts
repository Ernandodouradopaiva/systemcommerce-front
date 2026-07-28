import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';
import type { DashboardParams, DashboardSummary } from '@/dashboard/types';

export const dashboardApi = {
  summary(params: DashboardParams = {}) {
    return http.get<ApiResponse<DashboardSummary>>('/api/v1/dashboard', {
      params: {
        topLimit: params.topLimit,
        periodDays: params.periodDays,
        storeId: params.storeId || undefined,
        scope: params.scope || undefined,
      },
    });
  },
};
