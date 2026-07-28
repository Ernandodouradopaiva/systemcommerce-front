import type { QueryClient } from '@tanstack/react-query';

/** Prefixos de query operacionais que devem ser invalidados ao trocar de loja. */
const OPERATIONAL_ROOTS = [
  'inventory',
  'sales',
  'dashboard',
  'reports',
  'products',
  'customers',
  'payments',
  'pos',
  'employees',
  'sellers',
  'store-products',
  'stock-transfers',
  'stock-entries',
  'commissions',
  'audit-logs',
] as const;

export function invalidateStoreScopedQueries(queryClient: QueryClient): void {
  for (const root of OPERATIONAL_ROOTS) {
    void queryClient.invalidateQueries({ queryKey: [root] });
  }
}

export function removeStoreScopedQueries(queryClient: QueryClient): void {
  for (const root of OPERATIONAL_ROOTS) {
    queryClient.removeQueries({ queryKey: [root] });
  }
}
