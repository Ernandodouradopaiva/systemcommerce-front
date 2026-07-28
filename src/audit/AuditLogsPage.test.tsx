import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { AuditLogsPage } from '@/audit/AuditLogsPage';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';

vi.mock('@/audit/auditApi', () => ({
  auditApi: {
    list: vi.fn(),
  },
}));

import { auditApi } from '@/audit/auditApi';

const mockedApi = vi.mocked(auditApi);

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter>
            <AuditLogsPage />
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('AuditLogsPage', () => {
  beforeEach(() => {
    mockedApi.list.mockReset();
    mockedApi.list.mockResolvedValue({
      data: {
        data: [
          {
            id: 'a1',
            module: 'AUTH',
            entityName: 'Auth',
            entityId: 'u1',
            action: 'LOGIN',
            oldValues: null,
            newValues: { login: 'admin' },
            details: 'Login bem-sucedido',
            ipAddress: '127.0.0.1',
            correlationId: 'corr-1',
            performedById: 'u1',
            performedByName: 'Admin',
            performedByLogin: 'admin',
            performedAt: '2026-07-17T12:00:00Z',
          },
        ],
        page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },
        timestamp: '2026-07-17T12:00:00Z',
        correlationId: 'corr-page',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista eventos e aplica filtros enviados à API', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('Auditoria')).toBeInTheDocument();
    expect(await screen.findByText('Login')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /filtrar|aplicar|buscar/i }));

    await waitFor(() => {
      expect(mockedApi.list).toHaveBeenCalled();
    });

    const lastCall = mockedApi.list.mock.calls.at(-1)?.[0];
    expect(lastCall).toMatchObject({ page: 0, size: 20 });
  });

  it('expande detalhes ao clicar na linha', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText('Login');
    await user.click(screen.getByText('Login'));

    expect(await screen.findByText(/Correlation ID: corr-1/)).toBeInTheDocument();
    expect(screen.getByText(/"login": "admin"/)).toBeInTheDocument();
  });
});
