import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UsersPage } from '@/users/UsersPage';
import { pageOk, renderApp } from '@/test/testUtils';

vi.mock('@/users/usersApi', () => ({
  usersApi: {
    list: vi.fn(),
    listRoles: vi.fn(),
    create: vi.fn(),
    activate: vi.fn(),
    deactivate: vi.fn(),
    block: vi.fn(),
    unblock: vi.fn(),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { usersApi } from '@/users/usersApi';

const mocked = vi.mocked(usersApi);

describe('UsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.list.mockResolvedValue(
      pageOk([
        {
          id: 'u-1',
          name: 'Admin',
          email: 'admin@example.com',
          login: 'admin',
          status: 'ACTIVE',
          active: true,
          failedLoginAttempts: 0,
          lastLoginAt: null,
          lockedUntil: null,
          roles: ['ADMIN'],
          permissions: [],
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ]),
    );
    mocked.listRoles.mockResolvedValue({
      data: {
        data: [
          {
            id: 'r-1',
            code: 'SELLER',
            name: 'Vendedor',
            description: null,
          },
        ],
        timestamp: '2026-01-01T00:00:00Z',
        correlationId: 'test',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista usuários da API e permite filtrar', async () => {
    const user = userEvent.setup({ delay: null });
    renderApp(<UsersPage />);

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/pesquisar usuários/i), 'admin');
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      expect(mocked.list).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'admin', page: 0 }),
      );
    });
  });

  it('cria usuário enviando payload à API', async () => {
    const user = userEvent.setup({ delay: null });
    mocked.create.mockResolvedValue({
      data: {
        data: {
          id: 'u-2',
          name: 'Novo Vendedor',
          email: 'vendedor@example.com',
          login: 'vendedor',
          status: 'ACTIVE',
          active: true,
          failedLoginAttempts: 0,
          lastLoginAt: null,
          lockedUntil: null,
          roles: ['SELLER'],
          permissions: [],
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        timestamp: '2026-01-01T00:00:00Z',
        correlationId: 'test',
      },
      status: 201,
      statusText: 'Created',
      headers: {},
      config: {} as never,
    });

    renderApp(<UsersPage />);
    await screen.findByText('Admin');
    await user.click(screen.getByRole('button', { name: /novo usuário/i }));

    // Aguarda o dialog abrir
    await screen.findByRole('dialog');

    await user.type(screen.getByLabelText(/nome do usuário/i), 'Novo Vendedor');
    await user.type(screen.getByLabelText(/e-mail do usuário/i), 'vendedor@example.com');
    await user.type(screen.getByLabelText(/login do usuário/i), 'vendedor');
    await user.type(screen.getByLabelText(/senha do usuário/i), 'Seller@123!');
    await user.click(screen.getByRole('button', { name: /^criar$/i }));

    await waitFor(
      () => {
        expect(mocked.create).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Novo Vendedor',
            email: 'vendedor@example.com',
            login: 'vendedor',
            password: 'Seller@123!',
            roleCodes: ['SELLER'],
          }),
        );
      },
      { timeout: 30000 },
    );
  }, 60000);
});
