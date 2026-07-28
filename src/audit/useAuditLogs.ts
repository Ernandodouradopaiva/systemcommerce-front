import { useQuery } from '@tanstack/react-query';
import { auditApi } from '@/audit/auditApi';
import type { AuditListParams } from '@/audit/types';
import { useCurrentStoreOptional } from '@/storeContext/StoreContext';

export const auditKeys = {
  all: ['audit-logs'] as const,
  list: (params: AuditListParams) => [...auditKeys.all, 'list', params] as const,
};

function withStoreScope(params: AuditListParams, storeId: string | null, isConsolidated: boolean): AuditListParams {
  if (params.storeId) {
    return params;
  }
  if (isConsolidated) {
    return params;
  }
  if (storeId) {
    return { ...params, storeId };
  }
  return params;
}

export function useAuditLogsQuery(params: AuditListParams) {
  const storeCtx = useCurrentStoreOptional();
  const scopedParams = withStoreScope(
    params,
    storeCtx?.currentStoreId ?? null,
    storeCtx?.isConsolidated ?? false,
  );

  return useQuery({
    queryKey: auditKeys.list(scopedParams),
    queryFn: async () => (await auditApi.list(scopedParams)).data,
  });
}