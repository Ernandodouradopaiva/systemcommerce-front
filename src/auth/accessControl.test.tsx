import type { ReactElement } from 'react';
import { ThemeProvider } from '@mui/material';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { LoginPage } from '@/auth/LoginPage';
import { PermissionGate } from '@/auth/PermissionGate';
import { ProtectedRoute } from '@/auth/RouteGuards';
import { emitSessionInvalidated } from '@/auth/sessionEvents';
import { tokenStore } from '@/auth/tokenStore';
import { LoadingOverlayProvider } from '@/components/LoadingOverlay';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/auth/authApi', () => ({
  authApi: {
    login: vi.fn(),
    logout: vi.fn(),
    refresh: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
    changePassword: vi.fn(),
  },
}));

import { authApi } from '@/auth/authApi';

const mockedAuthApi = vi.mocked(authApi);

function renderWithProviders(ui: ReactElement, initialPath = '/login') {
  return render(
    <ThemeProvider theme={appTheme}>
      <LoadingOverlayProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
        </AuthProvider>
      </LoadingOverlayProvider>
    </ThemeProvider>,
  );
}

function authPayload(permissions: string[], roles = ['ADMIN']) {
  return {
    data: {
      data: {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        refreshExpiresIn: 604800,
        user: {
          id: 'u1',
          name: 'Admin',
          email: 'admin@systemcommerce.local',
          login: 'admin',
          roles,
          permissions,
        },
      },
      timestamp: new Date().toISOString(),
    },
  };
}

describe('controle de acesso — login e sessão', () => {
  beforeEach(() => {
    tokenStore.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    mockedAuthApi.refresh.mockRejectedValue(new Error('no session'));
  });

  it('realiza login com sucesso e exibe usuário autenticado', async () => {
    const user = userEvent.setup();
    mockedAuthApi.login.mockResolvedValue(authPayload(['USER_READ', 'DASHBOARD_READ']) as never);

    function ProfileProbe() {
      const { user: current, isAuthenticated } = useAuth();
      if (!isAuthenticated) {
        return <div>anon</div>;
      }
      return (
        <div>
          <span>{current?.name}</span>
          <span>{current?.roles.join(',')}</span>
        </div>
      );
    }

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<ProfileProbe />} />
      </Routes>,
    );

    await waitFor(() => expect(screen.getByLabelText(/^usuário$/i)).toBeInTheDocument());

    await user.type(screen.getByLabelText(/^usuário$/i), 'admin');
    await user.type(screen.getByLabelText(/^senha$/i), 'Admin@123');
    await user.click(screen.getByRole('button', { name: /^entrar$/i }));

    await waitFor(() => {
      expect(mockedAuthApi.login).toHaveBeenCalledWith({
        username: 'admin',
        password: 'Admin@123',
      });
    });

    await waitFor(() => expect(screen.getByText('Admin')).toBeInTheDocument());
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
    expect(tokenStore.getAccessToken()).toBe('access-token');
    expect(tokenStore.getRefreshToken()).toBe('refresh-token');
  });

  it('exibe mensagem da API em erro de autenticação', async () => {
    const user = userEvent.setup();
    mockedAuthApi.login.mockRejectedValue(
      new ApiClientError({
        timestamp: new Date().toISOString(),
        status: 401,
        error: 'Unauthorized',
        code: 'UNAUTHENTICATED',
        message: 'Credenciais inválidas',
        path: '/api/v1/auth/login',
      }),
    );

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>,
    );

    await waitFor(() => expect(screen.getByLabelText(/^usuário$/i)).toBeInTheDocument());
    await user.type(screen.getByLabelText(/^usuário$/i), 'admin');
    await user.type(screen.getByLabelText(/^senha$/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /^entrar$/i }));

    expect(await screen.findByText('Credenciais inválidas')).toBeInTheDocument();
    expect(tokenStore.getAccessToken()).toBeNull();
  });

  it('permite rota quando há permissão da API', async () => {
    mockedAuthApi.refresh.mockResolvedValue(authPayload(['USER_READ']) as never);
    sessionStorage.setItem('sc.refreshToken', 'refresh-token');

    renderWithProviders(
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route
            path="/users"
            element={
              <PermissionGate permissions={['USER_READ']}>
                <div>Área de usuários</div>
              </PermissionGate>
            }
          />
        </Route>
      </Routes>,
      '/users',
    );

    expect(await screen.findByText('Área de usuários')).toBeInTheDocument();
  });

  it('bloqueia rota sem permissão', async () => {
    mockedAuthApi.refresh.mockResolvedValue(authPayload(['SALE_READ']) as never);
    sessionStorage.setItem('sc.refreshToken', 'refresh-token');

    renderWithProviders(
      <Routes>
        <Route path="/403" element={<div>Sem permissão</div>} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/users"
            element={
              <PermissionGate permissions={['USER_READ']}>
                <div>Área de usuários</div>
              </PermissionGate>
            }
          />
        </Route>
      </Routes>,
      '/users',
    );

    expect(await screen.findByText('Sem permissão')).toBeInTheDocument();
    expect(screen.queryByText('Área de usuários')).not.toBeInTheDocument();
  });

  it('encerra sessão no logout', async () => {
    mockedAuthApi.refresh.mockResolvedValue(authPayload(['USER_READ']) as never);
    mockedAuthApi.logout.mockResolvedValue({
      data: { data: { message: 'ok' }, timestamp: new Date().toISOString() },
    } as never);
    sessionStorage.setItem('sc.refreshToken', 'refresh-token');

    function LogoutProbe() {
      const { logout, isAuthenticated, status } = useAuth();
      if (status === 'bootstrapping') {
        return <div>loading</div>;
      }
      return (
        <div>
          <span>{isAuthenticated ? 'auth' : 'anon'}</span>
          <button type="button" onClick={() => void logout()}>
            Sair
          </button>
        </div>
      );
    }

    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/" element={<LogoutProbe />} />
      </Routes>,
      '/',
    );

    expect(await screen.findByText('auth')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /sair/i }));
    await waitFor(() => expect(screen.getByText('anon')).toBeInTheDocument());
    expect(mockedAuthApi.logout).toHaveBeenCalled();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('trata expiração da sessão limpando tokens', async () => {
    mockedAuthApi.refresh.mockResolvedValue(authPayload(['USER_READ']) as never);
    sessionStorage.setItem('sc.refreshToken', 'refresh-token');

    function Probe() {
      const { isAuthenticated, status, sessionMessage } = useAuth();
      if (status === 'bootstrapping') {
        return <div>loading</div>;
      }
      return (
        <div>
          <span>{isAuthenticated ? 'auth' : 'anon'}</span>
          <span>{sessionMessage ?? 'sem-msg'}</span>
        </div>
      );
    }

    renderWithProviders(
      <Routes>
        <Route path="/" element={<Probe />} />
      </Routes>,
      '/',
    );

    expect(await screen.findByText('auth')).toBeInTheDocument();
    act(() => {
      emitSessionInvalidated('TOKEN_EXPIRED');
    });
    await waitFor(() => expect(screen.getByText('anon')).toBeInTheDocument());
    expect(screen.getByText(/sessão expirou/i)).toBeInTheDocument();
    expect(tokenStore.getAccessToken()).toBeNull();
  });
});
