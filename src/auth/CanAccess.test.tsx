import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CanAccess } from '@/auth/CanAccess';

vi.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({
    hasPermission: (permission: string | string[]) => {
      const required = Array.isArray(permission) ? permission : [permission];
      return required.every((code) => code === 'USER_READ');
    },
    hasAnyPermission: (permissions: string[]) => permissions.includes('USER_READ'),
  }),
}));

describe('CanAccess', () => {
  it('exibe conteúdo quando há permissão', () => {
    render(
      <CanAccess permission="USER_READ">
        <button type="button">Criar</button>
      </CanAccess>,
    );
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument();
  });

  it('oculta conteúdo sem permissão', () => {
    render(
      <CanAccess permission="USER_DELETE" fallback={<span>oculto</span>}>
        <button type="button">Excluir</button>
      </CanAccess>,
    );
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
    expect(screen.getByText('oculto')).toBeInTheDocument();
  });
});
