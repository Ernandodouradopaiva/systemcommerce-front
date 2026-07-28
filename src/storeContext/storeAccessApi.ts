import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';
import type { AccessibleStore } from '@/storeContext/types';

export const storeAccessApi = {
  listAccessible: () =>
    http.get<ApiResponse<AccessibleStore[]>>('/api/v1/store-access/accessible-stores'),

  switchContext: (storeId: string) =>
    http.post<ApiResponse<{ storeId: string; organizationId: string; source: string }>>(
      '/api/v1/store-access/context/switch',
      { storeId },
    ),

  currentContext: () =>
    http.get<ApiResponse<{ storeId: string; organizationId: string; source: string }>>(
      '/api/v1/store-access/context/current',
    ),
};
