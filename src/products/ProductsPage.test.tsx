import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { ProductsPage } from '@/products/ProductsPage';

vi.mock('@/products/productsApi', () => ({
  productsApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    activate: vi.fn(),
    inactivate: vi.fn(),
  },
}));

vi.mock('@/categories/categoriesApi', () => ({
  categoriesApi: {
    list: vi.fn().mockResolvedValue({
      data: {
        data: [],
        page: { number: 0, size: 100, totalElements: 0, totalPages: 0 },
        timestamp: '2026-01-01T00:00:00Z',
        correlationId: 'test',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    }),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { productsApi } from '@/products/productsApi';

const mockedApi = vi.mocked(productsApi);

function renderList() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter initialEntries={['/products']}>
            <Routes>
              <Route path="/products" element={<ProductsPage />} />
            </Routes>
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('ProductsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.list.mockResolvedValue({
      data: {
        data: [
          {
            id: 'p1',
            internalCode: 'INT-1',
            sku: 'SKU-MOUSE',
            barcode: '789',
            name: 'Mouse óptico',
            description: null,
            categoryId: 'c1',
            categoryName: 'Periféricos',
            unitOfMeasure: 'UN',
            costPrice: 20,
            salePrice: 49.9,
            minStock: 10,
            currentStock: 3,
            stockBelowMinimum: true,
            allowNegativeStock: false,
            status: 'ACTIVE',
            active: true,
            imageUrl: null,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        page: { number: 0, size: 10, totalElements: 1, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00Z',
        correlationId: 'test',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista produtos, destaca estoque baixo da API e filtra por SKU', async () => {
    const user = userEvent.setup();
    renderList();

    expect(await screen.findByText('Mouse óptico')).toBeInTheDocument();
    expect(screen.getByText('SKU-MOUSE')).toBeInTheDocument();
    expect(screen.getByText('Abaixo do mínimo')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/filtrar por sku/i), 'SKU-MOUSE');
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      const lastCall = mockedApi.list.mock.calls.at(-1)?.[0];
      expect(lastCall?.sku).toBe('SKU-MOUSE');
    });
  });
});
