import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/auth/AuthContext';

type Props = {
  permissions: string[];
  children: ReactNode;
};

/** Gate visual de rota. A API permanece como autoridade final. */
export function PermissionGate({ permissions, children }: Props) {
  const { hasAnyPermission } = useAuth();

  if (!hasAnyPermission(permissions)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
