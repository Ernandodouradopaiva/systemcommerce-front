import type { ReactNode } from 'react';
import { useAuth } from '@/auth/AuthContext';

type CanAccessProps = {
  permission?: string | string[];
  anyOf?: string[];
  fallback?: ReactNode;
  children: ReactNode;
};

/**
 * Proteção visual apenas. A API continua sendo a fonte de verdade da autorização.
 */
export function CanAccess({ permission, anyOf, fallback = null, children }: CanAccessProps) {
  const { hasPermission, hasAnyPermission } = useAuth();

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  if (anyOf && anyOf.length > 0 && !hasAnyPermission(anyOf)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
