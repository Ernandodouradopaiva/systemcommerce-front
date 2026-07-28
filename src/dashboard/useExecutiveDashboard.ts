import { useQuery } from '@tanstack/react-query';
import {
  executiveDashboardApi,
  type ExecutiveDashboardParams,
} from '@/dashboard/executiveDashboardApi';

export const executiveDashboardKeys = {
  all: ['executive-dashboard'] as const,
  summary: (params: ExecutiveDashboardParams) =>
    [...executiveDashboardKeys.all, 'summary', params] as const,
};

export function useExecutiveDashboardQuery(params: ExecutiveDashboardParams) {
  return useQuery({
    queryKey: executiveDashboardKeys.summary(params),
    queryFn: async () => {
      const response = await executiveDashboardApi.summary(params);
      return response.data.data;
    },
  });
}
