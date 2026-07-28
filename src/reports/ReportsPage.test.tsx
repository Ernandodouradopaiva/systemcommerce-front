import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { ReportsPage } from '@/reports/ReportsPage';

vi.mock('@/reports/reportsApi', () => ({
  reportsApi: {
    sales: vi.fn(),
    salesByCustomer: vi.fn(),
    salesByProduct: vi.fn(),
    salesBySeller: vi.fn(),
    topSold: vi.fn(),
    inventoryCurrent: vi.fn(),
    inventoryBelowMinimum: vi.fn(),
    inventoryMovements: vi.fn(),
    payments: vi.fn(),
    paymentsByMethod: vi.fn(),
    customers: vi.fn(),
  },
}));

vi.mock('@/storeContext/StoreContext', () => ({
  useCurrentStore: () => ({
    currentStoreId: 'store-1',
    isConsolidated: false,
  }),
}));

vi.mock('@/reports/downloadCsv', async () => {
  const actual = await vi.importActual<typeof import('@/reports/downloadCsv')>(
    '@/reports/downloadCsv',
  );
  return {
    ...actual,
    downloadReportCsv: vi.fn().mockResolvedValue(undefined),
  };
});

import { downloadReportCsv } from '@/reports/downloadCsv';
import { reportsApi } from '@/reports/reportsApi';

const mockedApi = vi.mocked(reportsApi);
const mockedDownload = vi.mocked(downloadReportCsv);

function page<T>(data: T[]) {
  return {
    data: {
      data,
      page: { number: 0, size: 20, totalElements: data.length, totalPages: 1 },
      timestamp: '2026-07-18T00:00:00Z',
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  };
}

function renderReports() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter>
            <ReportsPage />
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.sales.mockResolvedValue(
      page([
        {
          id: 's1',
          saleNumber: 'V00000009',
          saleDate: '2026-07-18T10:00:00Z',
          status: 'CONFIRMED',
          totalAmount: 80,
          customerName: 'Maria',
          sellerName: 'Admin',
        },
      ]),
    );
    mockedApi.inventoryBelowMinimum.mockResolvedValue(
      page([
        {
          inventoryId: 'i1',
          productId: 'p1',
          productSku: 'MS-001',
          productName: 'Mouse',
          quantity: 2,
          minStock: 10,
          unitOfMeasure: 'UN',
        },
      ]),
    );
  });

  it('lista relatório de vendas com dados da API e exporta CSV', async () => {
    const user = userEvent.setup();
    renderReports();

    expect(await screen.findByText('V00000009')).toBeInTheDocument();
    expect(screen.getByText('Maria')).toBeInTheDocument();
    expect(screen.getByText(/Total de registros \(API\): 1/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /exportar csv/i }));
    await waitFor(() => {
      expect(mockedDownload).toHaveBeenCalledWith(
        'sales',
        expect.objectContaining({ page: 0, size: 20 }),
      );
    });
  });

  it('troca o tipo de relatório e consulta a API correspondente', async () => {
    const user = userEvent.setup();
    renderReports();
    await screen.findByText('V00000009');

    await user.click(screen.getByLabelText(/tipo de relatório/i));
    await user.click(await screen.findByRole('option', { name: /estoque abaixo do mínimo/i }));
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    expect(await screen.findByText('Mouse')).toBeInTheDocument();
    await waitFor(() => {
      expect(mockedApi.inventoryBelowMinimum).toHaveBeenCalled();
    });
  });
});
