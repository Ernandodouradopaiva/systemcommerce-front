import type { ReactNode } from 'react';

import { ThemeProvider } from '@mui/material';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { render, screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/app/theme';

import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';

import { InventoryPage } from '@/inventory/InventoryPage';

import { InventoryMovementsPage } from '@/inventory/InventoryMovementsPage';



vi.mock('@/inventory/inventoryApi', () => ({

  inventoryApi: {

    list: vi.fn(),

    listByStore: vi.fn(),

    listBelowMinimum: vi.fn(),

    getBalance: vi.fn(),

    getConsolidated: vi.fn(),

    checkAvailability: vi.fn(),

    listMovements: vi.fn(),

    listAdjustmentReasons: vi.fn(),

    registerEntry: vi.fn(),

    registerExit: vi.fn(),

    registerAdjustment: vi.fn(),

  },

}));



vi.mock('@/sales/salesApi', () => ({

  salesApi: {

    listValidWarehouses: vi.fn().mockResolvedValue({

      data: { data: [], page: { number: 0, size: 50, totalElements: 0, totalPages: 0 } },

      status: 200,

      statusText: 'OK',

      headers: {},

      config: {} as never,

    }),

  },

}));



vi.mock('@/storeContext/StoreContext', () => ({

  useCurrentStore: () => ({

    currentStoreId: 'store-1',

    isConsolidated: false,

    stores: [{ storeId: 'store-1', storeCode: 'LOJA-01', storeName: 'Loja 01' }],

  }),

}));



vi.mock('@/storeContext/StoreSelector', () => ({

  StoreSelector: () => null,

}));



vi.mock('@/products/productsApi', () => ({

  productsApi: {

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



import { inventoryApi } from '@/inventory/inventoryApi';



const mockedApi = vi.mocked(inventoryApi);



const balanceRow = {

  inventoryId: 'inv-1',

  productId: 'p1',

  productSku: 'MS-001',

  productName: 'Mouse óptico',

  unitOfMeasure: 'UN',

  storeId: 'store-1',

  storeCode: 'LOJA-01',

  warehouseId: 'wh-1',

  warehouseCode: 'DEP-01',

  physicalQuantity: 3,

  availableQuantity: 2,

  reservedQuantity: 1,

  blockedQuantity: 0,

  inTransitQuantity: 0,

  minStock: 10,

  stockBelowMinimum: true,

  allowNegativeStock: false,

  version: 1,

  updatedAt: '2026-01-01T12:00:00Z',

};



function providers(path: string) {

  const client = new QueryClient({

    defaultOptions: { queries: { retry: false } },

  });

  return render(

    <QueryClientProvider client={client}>

      <ThemeProvider theme={appTheme}>

        <GlobalErrorProvider>

          <MemoryRouter initialEntries={[path]}>

            <Routes>

              <Route path="/inventory" element={<InventoryPage />} />

              <Route path="/inventory/movements" element={<InventoryMovementsPage />} />

            </Routes>

          </MemoryRouter>

        </GlobalErrorProvider>

      </ThemeProvider>

    </QueryClientProvider>,

  );

}



describe('InventoryPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockedApi.listByStore.mockResolvedValue({

      data: {

        data: [balanceRow],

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



  it('lista posição de estoque e filtra via API', async () => {

    const user = userEvent.setup();

    providers('/inventory');



    expect(await screen.findByText('Mouse óptico')).toBeInTheDocument();

    expect(screen.getAllByText(/Abaixo mín/i).length).toBeGreaterThan(0);



    await user.type(screen.getByLabelText(/pesquisar estoque/i), 'Mouse');

    await user.click(screen.getByRole('button', { name: /filtrar/i }));



    await waitFor(() => {

      const lastCall = mockedApi.listByStore.mock.calls.at(-1)?.[1];

      expect(lastCall?.search).toBe('Mouse');

    });

  });

});



describe('InventoryMovementsPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockedApi.listMovements.mockResolvedValue({

      data: {

        data: [

          {

            id: 'm1',

            productId: 'p1',

            productSku: 'MS-001',

            productName: 'Mouse óptico',

            type: 'ENTRY',

            quantity: 10,

            previousBalance: 0,

            newBalance: 10,

            origin: 'MANUAL',

            originId: null,

            reason: 'Entrada de estoque',

            adjustmentReasonId: null,

            adjustmentReasonCode: null,

            adjustmentReasonDescription: null,

            observation: null,

            userId: 'u1',

            userName: 'Admin',

            createdAt: '2026-01-01T12:00:00Z',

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



  it('exibe saldo anterior, quantidade, posterior, origem e usuário da API', async () => {

    providers('/inventory/movements');



    expect(await screen.findByText('Entrada')).toBeInTheDocument();

    expect(screen.getByText('MANUAL')).toBeInTheDocument();

    expect(screen.getByText('Admin')).toBeInTheDocument();

    expect(screen.getAllByText('10').length).toBeGreaterThan(0);

  });



  it('filtra movimentações por tipo na API', async () => {

    const user = userEvent.setup();

    providers('/inventory/movements');



    await screen.findByText('Entrada');

    await user.click(screen.getByLabelText(/filtrar por tipo/i));

    await user.click(await screen.findByRole('option', { name: /^venda$/i }));

    await user.click(screen.getByRole('button', { name: /filtrar/i }));



    await waitFor(() => {

      const lastCall = mockedApi.listMovements.mock.calls.at(-1)?.[0];

      expect(lastCall?.type).toBe('SALE');

    });

  });

});


