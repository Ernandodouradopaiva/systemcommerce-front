import type { PosTerminal } from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export const posTerminalsApi = {
  listAvailable(storeId?: string) {
    return http.get<PageResponse<PosTerminal>>('/api/v1/pos-terminals/available', {
      params: { storeId: storeId || undefined, size: 50 },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<PosTerminal>>(`/api/v1/pos-terminals/${id}`);
  },
};
