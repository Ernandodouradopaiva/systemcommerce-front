import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PermissionGuard } from '@/auth/accessGuards';

vi.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({
    hasPermission: (p: string | string[]) =>
      Array.isArray(p) ? p.includes('SALES_ORDER_READ') : p === 'SALES_ORDER_READ',
    hasAnyPermission: (ps: string[]) => ps.includes('SALES_ORDER_READ'),
    isAuthenticated: true,
  }),
}));

vi.mock('@/storeContext/StoreContext', () => ({
  useCurrentStore: () => ({ currentStoreId: 's1', isConsolidated: false }),
}));

describe('PermissionGuard', () => {
  it('mostra conteúdo autorizado', () => {
    render(
      <PermissionGuard permission="SALES_ORDER_READ">
        <button type="button">Ok</button>
      </PermissionGuard>,
    );
    expect(screen.getByText('Ok')).toBeInTheDocument();
  });

  it('oculta conteúdo sem permissão', () => {
    render(
      <PermissionGuard permission="SALES_ORDER_CANCEL">
        <button type="button">Cancelar</button>
      </PermissionGuard>,
    );
    expect(screen.queryByText('Cancelar')).not.toBeInTheDocument();
  });
});
