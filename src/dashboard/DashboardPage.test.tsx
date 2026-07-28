import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { DashboardPage } from '@/dashboard/DashboardPage';

vi.mock('@/dashboard/dashboardApi', () => ({
  dashboardApi: {
    summary: vi.fn(),
  },
}));

vi.mock('@/storeContext/StoreContext', () => ({
  useCurrentStore: () => ({
    currentStoreId: 'store-1',
    isConsolidated: false,
  }),
}));

vi.mock('@mui/x-charts/BarChart', () => ({
  BarChart: () => <div data-testid="bar-chart">bar</div>,
}));
vi.mock('@mui/x-charts/LineChart', () => ({
  LineChart: () => <div data-testid="line-chart">line</div>,
}));
vi.mock('@mui/x-charts/PieChart', () => ({
  PieChart: () => <div data-testid="pie-chart">pie</div>,
}));

import { dashboardApi } from '@/dashboard/dashboardApi';

const mockedApi = vi.mocked(dashboardApi);

function renderDashboard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter>
            <DashboardPage />
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.summary.mockResolvedValue({
      data: {
        data: {
          generatedAt: '2026-07-18T12:00:00Z',
          dayFrom: '2026-07-18T00:00:00Z',
          dayToExclusive: '2026-07-19T00:00:00Z',
          monthFrom: '2026-07-01T00:00:00Z',
          monthToExclusive: '2026-08-01T00:00:00Z',
          salesToday: { totalAmount: 100, count: 1 },
          salesMonth: { totalAmount: 500, count: 4 },
          averageTicketMonth: 125,
          topProducts: [
            {
              id: 'p1',
              code: 'MS-001',
              name: 'Mouse',
              quantityOrCount: 3,
              amount: 150,
            },
          ],
          topCustomers: [],
          stockBelowMinimumCount: 2,
          salesByStatus: [{ status: 'PAID', count: 2, totalAmount: 300 }],
          salesByPeriod: [{ day: '2026-07-18', totalAmount: 100, count: 1 }],
          receiptsByPaymentMethod: [{ method: 'PIX', totalAmount: 200, count: 2 }],
        },
        timestamp: '2026-07-18T12:00:00Z',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('exibe cards e tabela com dados exatamente da API', async () => {
    renderDashboard();

    expect(await screen.findByText('Vendas do dia')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*100,00/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*500,00/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*125,00/)).toBeInTheDocument();
    expect(screen.getByText('Mouse')).toBeInTheDocument();
    expect(screen.getByText(/2 produto\(s\) com saldo abaixo do mínimo/i)).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });

  it('envia filtro de período para a API', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('Vendas do dia');

    await user.click(screen.getByLabelText(/período do gráfico/i));
    await user.click(await screen.findByRole('option', { name: /últimos 30 dias/i }));
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      const last = mockedApi.summary.mock.calls.at(-1)?.[0];
      expect(last?.periodDays).toBe(30);
    });
  });
});
