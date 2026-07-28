import type { ButtonProps } from '@mui/material';
import { Button } from '@mui/material';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { CanAccess } from '@/auth/CanAccess';
import { useCurrentStore } from '@/storeContext/StoreContext';

/** Alias explícito do contrato Prompt 164. */
export function PermissionGuard({
  permission,
  anyOf,
  fallback = null,
  children,
}: {
  permission?: string | string[];
  anyOf?: string[];
  fallback?: ReactNode;
  children: ReactNode;
}) {
  return (
    <CanAccess permission={permission} anyOf={anyOf} fallback={fallback}>
      {children}
    </CanAccess>
  );
}

export function ActionGuard({
  permission,
  confirmMessage,
  children,
}: {
  permission: string;
  confirmMessage?: string;
  children: (props: { onProtectedClick: (action: () => void) => void; allowed: boolean }) => ReactNode;
}) {
  const { hasPermission } = useAuth();
  const allowed = hasPermission(permission);
  const onProtectedClick = (action: () => void) => {
    if (!allowed) return;
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    action();
  };
  return <>{children({ onProtectedClick, allowed })}</>;
}

export function StoreScopeGuard({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { currentStoreId, isConsolidated } = useCurrentStore();
  if (!isConsolidated && !currentStoreId) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}

export function AuthorizedRoute({
  anyOf,
  children,
}: {
  anyOf: string[];
  children: ReactNode;
}) {
  const { hasAnyPermission, isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!hasAnyPermission(anyOf)) {
    return <Navigate to="/403" replace />;
  }
  return <>{children}</>;
}

export function PermissionButton({
  permission,
  confirmMessage,
  children,
  ...props
}: ButtonProps & { permission: string; confirmMessage?: string }) {
  return (
    <ActionGuard permission={permission} confirmMessage={confirmMessage}>
      {({ onProtectedClick, allowed }) =>
        allowed ? (
          <Button
            {...props}
            onClick={(e) => {
              onProtectedClick(() => props.onClick?.(e));
            }}
          >
            {children}
          </Button>
        ) : null
      }
    </ActionGuard>
  );
}
