import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/dashboard/dashboardApi';
import type { DashboardParams } from '@/dashboard/types';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (params: DashboardParams) => [...dashboardKeys.all, 'summary', params] as const,
};

export function useDashboardQuery(params: DashboardParams) {
  return useQuery({
    queryKey: dashboardKeys.summary(params),
    queryFn: async () => {
      const response = await dashboardApi.summary(params);
      return response.data.data;
    },
  });
}
