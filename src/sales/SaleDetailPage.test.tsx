import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SaleDetailPage } from '@/sales/SaleDetailPage';
import type { Sale } from '@/sales/types';
import { apiOk, renderApp } from '@/test/testUtils';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/sales/salesApi', () => ({
  salesApi: {
    getById: vi.fn(),
    statusHistory: vi.fn(),
    confirm: vi.fn(),
    cancel: vi.fn(),
  },
}));

vi.mock('@/payments/paymentsApi', () => ({
  paymentsApi: {
    balance: vi.fn(),
    summary: vi.fn(),
    register: vi.fn(),
    confirm: vi.fn(),
    cancel: vi.fn(),
    listBySale: vi.fn(),
    change: vi.fn(),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { paymentsApi } from '@/payments/paymentsApi';
import { salesApi } from '@/sales/salesApi';

const mockedSales = vi.mocked(salesApi);
const mockedPayments = vi.mocked(paymentsApi);

function saleFixture(overrides: Partial<Sale> = {}): Sale {
  const status = overrides.status ?? 'DRAFT';
  const draft = status === 'DRAFT';
  const cancelled = status === 'CANCELLED';
  return {
    id: 'sale-1',
    saleNumber: 'V00000001',
    customerId: 'cust-1',
    customerName: 'Maria Silva',
    sellerId: 'user-1',
    sellerName: 'Admin',
    saleDate: '2026-01-01T12:00:00Z',
    subtotal: 100,
    discountAmount: 0,
    surchargeAmount: 0,
    freightAmount: 0,
    totalAmount: 100,
    notes: null,
    items: [
      {
        id: 'item-1',
        productId: 'prod-1',
        productSku: 'MS-001',
        productName: 'Mouse óptico',
        description: null,
        quantity: 2,
        unitPrice: 50,
        discountAmount: 0,
        lineSubtotal: 100,
        lineTotal: 100,
      },
    ],
    createdAt: '2026-01-01T12:00:00Z',
    updatedAt: '2026-01-01T12:00:00Z',
    ...overrides,
    status,
    canEdit: overrides.canEdit ?? draft,
    canConfirm: overrides.canConfirm ?? draft,
    canCancel: overrides.canCancel ?? !cancelled,
    canReceivePayment: overrides.canReceivePayment ?? (!draft && !cancelled),
  };
}

function mockPaymentQueries(balanceDue = 100) {
  mockedPayments.balance.mockResolvedValue(
    apiOk({
      saleId: 'sale-1',
      saleNumber: 'V00000001',
      saleStatus: 'CONFIRMED',
      saleTotal: 100,
      confirmedPaid: 100 - balanceDue,
      balanceDue,
    }),
  );
  mockedPayments.summary.mockResolvedValue(
    apiOk({
      saleId: 'sale-1',
      saleNumber: 'V00000001',
      saleStatus: 'CONFIRMED',
      saleTotal: 100,
      confirmedPaid: 100 - balanceDue,
      pendingAmount: 0,
      cancelledAmount: 0,
      refundedAmount: 0,
      balanceDue,
      fullyPaid: balanceDue <= 0,
      payments: [],
    }),
  );
}

describe('SaleDetailPage — confirmação, pagamento e cancelamento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedSales.statusHistory.mockResolvedValue(apiOk([]));
  });

  it('confirma venda em rascunho via API', async () => {
    const user = userEvent.setup({ delay: null });
    mockedSales.getById.mockResolvedValue(apiOk(saleFixture({ status: 'DRAFT' })));
    mockedSales.confirm.mockResolvedValue(apiOk(saleFixture({ status: 'CONFIRMED' })));

    renderApp(
      <Routes>
        <Route path="/sales/:id" element={<SaleDetailPage />} />
      </Routes>,
      '/sales/sale-1',
    );

    expect(await screen.findByText(/venda v00000001/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^confirmar$/i }));
    expect(await screen.findByText(/confirmar venda/i)).toBeInTheDocument();
    const confirmButtons = screen.getAllByRole('button', { name: /^confirmar$/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(mockedSales.confirm).toHaveBeenCalledWith('sale-1');
    });
    expect(await screen.findByText(/venda v00000001 confirmada/i)).toBeInTheDocument();
  });

  it('cancela venda confirmada com motivo', async () => {
    const user = userEvent.setup({ delay: null });
    mockedSales.getById.mockResolvedValue(apiOk(saleFixture({ status: 'CONFIRMED' })));
    mockedSales.cancel.mockResolvedValue(apiOk(saleFixture({ status: 'CANCELLED' })));
    mockPaymentQueries(100);

    renderApp(
      <Routes>
        <Route path="/sales/:id" element={<SaleDetailPage />} />
      </Routes>,
      '/sales/sale-1',
    );

    await screen.findByText(/venda v00000001/i);
    await user.click(screen.getByRole('button', { name: /cancelar venda/i }));
    await user.type(screen.getByLabelText(/motivo do cancelamento da venda/i), 'Cliente desistiu');
    await user.click(screen.getByRole('button', { name: /confirmar cancelamento/i }));

    await waitFor(() => {
      expect(mockedSales.cancel).toHaveBeenCalled();
    });
    expect(mockedSales.cancel).toHaveBeenCalledWith('sale-1', {
      reason: 'Cliente desistiu',
    });
  });

  it('registra pagamento confirmado na venda', async () => {
    const user = userEvent.setup({ delay: null });
    mockedSales.getById.mockResolvedValue(apiOk(saleFixture({ status: 'CONFIRMED' })));
    mockPaymentQueries(100);
    mockedPayments.register.mockResolvedValue(
      apiOk({
        id: 'pay-1',
        saleId: 'sale-1',
        saleNumber: 'V00000001',
        method: 'PIX',
        amount: 100,
        status: 'CONFIRMED',
        paidAt: '2026-01-01T13:00:00Z',
        externalReference: null,
        notes: null,
        installments: 1,
        tenderedAmount: null,
        changeAmount: 0,
        responsibleUserId: 'user-1',
        responsibleUserName: 'Admin',
        createdAt: '2026-01-01T13:00:00Z',
        updatedAt: '2026-01-01T13:00:00Z',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/sales/:id" element={<SaleDetailPage />} />
      </Routes>,
      '/sales/sale-1',
    );

    await screen.findByText(/venda v00000001/i);
    expect(await screen.findByRole('button', { name: /registrar pagamento/i })).toBeInTheDocument();

    const amount = screen.getByLabelText(/valor do pagamento/i);
    await user.clear(amount);
    await user.type(amount, '100');
    await user.click(screen.getByRole('button', { name: /registrar pagamento/i }));

    await waitFor(() => {
      expect(mockedPayments.register).toHaveBeenCalledWith(
        expect.objectContaining({
          saleId: 'sale-1',
          method: 'PIX',
          amount: 100,
          confirmImmediately: true,
        }),
      );
    });
    expect(
      await screen.findByText(/pagamento registrado e confirmado pela api/i),
    ).toBeInTheDocument();
  });

  it('exibe erro da API ao falhar confirmação', async () => {
    const user = userEvent.setup({ delay: null });
    mockedSales.getById.mockResolvedValue(apiOk(saleFixture({ status: 'DRAFT' })));
    mockedSales.confirm.mockRejectedValue(
      new ApiClientError({
        timestamp: '2026-01-01T00:00:00Z',
        status: 422,
        error: 'Unprocessable',
        code: 'INSUFFICIENT_STOCK',
        message: 'Estoque insuficiente para confirmar a venda',
        path: '/api/v1/sales/sale-1/confirm',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/sales/:id" element={<SaleDetailPage />} />
      </Routes>,
      '/sales/sale-1',
    );

    await screen.findByText(/venda v00000001/i);
    await user.click(screen.getByRole('button', { name: /^confirmar$/i }));
    const confirmButtons = screen.getAllByRole('button', { name: /^confirmar$/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    expect(await screen.findByText(/estoque insuficiente/i)).toBeInTheDocument();
  });
});
