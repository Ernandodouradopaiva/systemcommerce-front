import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';
import type { AuditListParams, AuditLog } from '@/audit/types';

export const auditApi = {
  list(params: AuditListParams = {}) {
    return http.get<PageResponse<AuditLog>>('/api/v1/audit-logs', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        userId: params.userId || undefined,
        module: params.module || undefined,
        action: params.action || undefined,
        entity: params.entity || undefined,
        storeId: params.storeId || undefined,
        organizationId: params.organizationId || undefined,
        from: params.from || undefined,
        to: params.to || undefined,
      },
    });
  },
};
