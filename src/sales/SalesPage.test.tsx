import type { ReactNode } from 'react';

import { ThemeProvider } from '@mui/material';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { render, screen, waitFor } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/app/theme';

import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';

import { SalesPage } from '@/sales/SalesPage';

import { SaleDraftPage } from '@/sales/SaleDraftPage';

import type { Sale } from '@/sales/types';

import { ApiClientError } from '@/utils/errors';



vi.mock('@/sales/salesApi', () => ({

  salesApi: {

    list: vi.fn(),

    getById: vi.fn(),

    statusHistory: vi.fn(),

    createDraft: vi.fn(),

    selectSeller: vi.fn(),

    listAuthorizedSellers: vi.fn().mockResolvedValue({

      data: { data: [], timestamp: '2026-01-01T00:00:00Z' },

      status: 200,

      statusText: 'OK',

      headers: {},

      config: {} as never,

    }),

    listValidWarehouses: vi.fn().mockResolvedValue({

      data: {

        data: [{ id: 'wh-1', code: 'DEP-01', name: 'Principal', storeId: 'store-1' }],

        page: { number: 0, size: 50, totalElements: 1, totalPages: 1 },

      },

      status: 200,

      statusText: 'OK',

      headers: {},

      config: {} as never,

    }),

    listStoreProducts: vi.fn().mockResolvedValue({

      data: {

        data: [

          {

            id: 'sp-1',

            productId: 'prod-1',

            productSku: 'MS-001',

            productName: 'Mouse óptico',

            localDefaultPrice: 50,

          },

        ],

        page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },

      },

      status: 200,

      statusText: 'OK',

      headers: {},

      config: {} as never,

    }),

    setCustomer: vi.fn(),

    applyDiscount: vi.fn(),

    applyFreight: vi.fn(),

    addItem: vi.fn(),

    updateItem: vi.fn(),

    removeItem: vi.fn(),

    confirm: vi.fn(),

    cancel: vi.fn(),

  },

}));



vi.mock('@/inventory/inventoryApi', () => ({

  inventoryApi: {

    checkAvailability: vi.fn().mockResolvedValue({

      data: {

        data: { availableQuantity: 10, availableForSale: true, message: null },

        timestamp: '2026-01-01T00:00:00Z',

      },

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

  }),

}));



vi.mock('@/storeContext/StoreSelector', () => ({

  StoreSelector: () => null,

}));



vi.mock('@/customers/customersApi', () => ({

  customersApi: {

    list: vi.fn().mockResolvedValue({

      data: {

        data: [

          {

            id: 'cust-1',

            type: 'PF',

            name: 'Maria Silva',

            tradeName: null,

            document: '52998224725',

            status: 'ACTIVE',

            active: true,

          },

        ],

        page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },

        timestamp: '2026-01-01T00:00:00Z',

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



import { salesApi } from '@/sales/salesApi';



const mockedSalesApi = vi.mocked(salesApi);



const draftSale: Sale = {

  id: 'sale-1',

  saleNumber: 'V00000001',

  customerId: null,

  customerName: null,

  sellerId: 'user-1',

  sellerName: 'Admin',

  storeId: 'store-1',

  storeCode: 'LOJA-01',

  warehouseId: 'wh-1',

  warehouseCode: 'DEP-01',

  saleDate: '2026-01-01T12:00:00Z',

  status: 'DRAFT',

  subtotal: 0,

  discountAmount: 0,

  surchargeAmount: 0,

  freightAmount: 0,

  totalAmount: 0,

  notes: null,

  items: [],

  canEdit: true,

  canConfirm: true,

  canCancel: true,

  canReceivePayment: false,

  createdAt: '2026-01-01T12:00:00Z',

  updatedAt: '2026-01-01T12:00:00Z',

};



function pageResponse(data: Sale[]) {

  return {

    data: {

      data,

      page: { number: 0, size: 20, totalElements: data.length, totalPages: 1 },

      timestamp: '2026-01-01T00:00:00Z',

      correlationId: 'test',

    },

    status: 200,

    statusText: 'OK',

    headers: {},

    config: {} as never,

  };

}



function apiData<T>(data: T) {

  return {

    data: { data, timestamp: '2026-01-01T00:00:00Z', correlationId: 'test' },

    status: 200,

    statusText: 'OK',

    headers: {},

    config: {} as never,

  };

}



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

              <Route path="/sales" element={<SalesPage />} />

              <Route path="/sales/:id/edit" element={<SaleDraftPage />} />

            </Routes>

          </MemoryRouter>

        </GlobalErrorProvider>

      </ThemeProvider>

    </QueryClientProvider>,

  );

}



describe('SalesPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockedSalesApi.list.mockResolvedValue(

      pageResponse([

        {

          ...draftSale,

          status: 'CONFIRMED',

          customerName: 'Maria Silva',

          totalAmount: 100,

          subtotal: 100,

        },

      ]),

    );

    mockedSalesApi.createDraft.mockResolvedValue(apiData(draftSale));

  });



  it('lista vendas e filtra via API', async () => {

    const user = userEvent.setup();

    providers('/sales');



    expect(await screen.findByText('V00000001')).toBeInTheDocument();

    expect(screen.getByText('Maria Silva')).toBeInTheDocument();

    expect(screen.getByText(/R\$\s*100,00/)).toBeInTheDocument();



    await user.type(screen.getByLabelText(/pesquisar vendas/i), 'Maria');

    await user.click(screen.getByRole('button', { name: /filtrar/i }));



    await waitFor(() => {

      const lastCall = mockedSalesApi.list.mock.calls.at(-1)?.[0];

      expect(lastCall?.search).toBe('Maria');

    });

  });



  it('cria rascunho via API ao clicar em Nova venda', async () => {

    const user = userEvent.setup();

    mockedSalesApi.getById.mockResolvedValue(apiData(draftSale));

    providers('/sales');



    await screen.findByText('V00000001');

    await user.click(screen.getByRole('button', { name: /nova venda/i }));



    await waitFor(() => {

      expect(mockedSalesApi.createDraft).toHaveBeenCalledWith({

        storeId: 'store-1',

        warehouseId: 'wh-1',

        sellerProfileId: null,

        customerId: null,

        notes: null,

      });

    });

    expect(await screen.findByText(/Rascunho V00000001 criado/i)).toBeInTheDocument();

  });

});



describe('SaleDraftPage fluxo principal', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockedSalesApi.getById.mockResolvedValue(apiData(draftSale));

  });



  it('adiciona item e substitui totais pelos oficiais da API', async () => {

    const user = userEvent.setup({ delay: null });

    const withItem: Sale = {

      ...draftSale,

      customerId: 'cust-1',

      customerName: 'Maria Silva',

      subtotal: 50,

      totalAmount: 50,

      items: [

        {

          id: 'item-1',

          productId: 'prod-1',

          productSku: 'MS-001',

          productName: 'Mouse óptico',

          description: 'Mouse óptico',

          quantity: 1,

          unitPrice: 50,

          discountAmount: 0,

          lineSubtotal: 50,

          lineTotal: 50,

        },

      ],

    };



    mockedSalesApi.setCustomer.mockResolvedValue(

      apiData({ ...draftSale, customerId: 'cust-1', customerName: 'Maria Silva' }),

    );

    mockedSalesApi.addItem.mockResolvedValue(apiData(withItem));



    providers('/sales/sale-1/edit');



    expect(await screen.findByText(/Venda V00000001/i)).toBeInTheDocument();



    const productInput = screen.getByLabelText(/pesquisar produto/i);

    await user.click(productInput);

    await user.type(productInput, 'Mouse');

    const option = await screen.findByText(/MS-001 — Mouse óptico/i);

    await user.click(option);

    await user.click(screen.getByRole('button', { name: /^incluir$/i }));



    await waitFor(() => {

      expect(mockedSalesApi.addItem).toHaveBeenCalledWith(

        'sale-1',

        expect.objectContaining({ productId: 'prod-1', quantity: 1 }),

      );

    });



    expect(await screen.findByText('Mouse óptico')).toBeInTheDocument();

    expect(screen.getByTestId('sale-totals-summary')).toHaveTextContent(/50,00/);

  });



  it('exibe mensagem clara de estoque insuficiente da API', async () => {

    const user = userEvent.setup();

    mockedSalesApi.addItem.mockRejectedValue(

      new ApiClientError({

        timestamp: '2026-01-01T00:00:00Z',

        status: 422,

        error: 'Unprocessable',

        code: 'BUSINESS_RULE',

        message: 'Estoque insuficiente para o produto',

        path: '/api/v1/sales/sale-1/items',

      }),

    );



    providers('/sales/sale-1/edit');

    await screen.findByText(/Venda V00000001/i);



    const productInput = screen.getByLabelText(/pesquisar produto/i);

    await user.click(productInput);

    await user.type(productInput, 'Mouse');

    await user.click(await screen.findByText(/MS-001 — Mouse óptico/i));

    await user.click(screen.getByRole('button', { name: /^incluir$/i }));



    expect(await screen.findByText(/estoque insuficiente/i)).toBeInTheDocument();

  });



  it('exibe acesso negado em 403', async () => {

    const user = userEvent.setup();

    mockedSalesApi.applyDiscount.mockRejectedValue(

      new ApiClientError({

        timestamp: '2026-01-01T00:00:00Z',

        status: 403,

        error: 'Forbidden',

        code: 'FORBIDDEN',

        message: 'Forbidden',

        path: '/api/v1/sales/sale-1/discount',

      }),

    );



    providers('/sales/sale-1/edit');

    await screen.findByText(/Venda V00000001/i);



    await user.clear(screen.getByLabelText(/desconto da venda/i));

    await user.type(screen.getByLabelText(/desconto da venda/i), '10');

    await user.click(screen.getByRole('button', { name: /aplicar desconto/i }));



    expect(await screen.findByText(/acesso negado/i)).toBeInTheDocument();

  });

});


