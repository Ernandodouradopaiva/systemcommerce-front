import { ThemeProvider } from '@mui/material';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { PosCustomerDialog } from '@/pos/components/PosCustomerDialog';
import { PosPromptDialog } from '@/pos/components/PosPromptDialog';
import { PosReceiveDialog } from '@/pos/components/PosReceiveDialog';
import type { PosPayment, PosSale, SalePaymentBalance } from '@/pos/types';

vi.mock('@/customers/customersApi', () => ({
  customersApi: {
    list: vi.fn(),
  },
}));

vi.mock('@/pos/posCheckoutApi', () => ({
  posCheckoutApi: {
    balance: vi.fn(),
    listPayments: vi.fn(),
    finalizeStatus: vi.fn(),
    change: vi.fn(),
    addPayment: vi.fn(),
    removePayment: vi.fn(),
    confirmPayment: vi.fn(),
    refusePayment: vi.fn(),
    finalize: vi.fn(),
  },
}));

vi.mock('@/pos/components/PosReceiptPreviewDialog', () => ({
  PosReceiptPreviewDialog: ({
    open,
    receipt,
  }: {
    open: boolean;
    receipt: { title?: string } | null;
  }) => (open && receipt ? <div data-testid="receipt-preview">{receipt.title ?? 'preview'}</div> : null),
}));

import { customersApi } from '@/customers/customersApi';
import { posCheckoutApi } from '@/pos/posCheckoutApi';

const mockedCustomers = vi.mocked(customersApi);
const mockedCheckout = vi.mocked(posCheckoutApi);

const sale: PosSale = {
  id: 'sale-1',
  saleNumber: 'V1',
  customerId: null,
  customerName: null,
  sellerId: 'u1',
  sellerName: 'Op',
  saleDate: '2026-01-01T00:00:00Z',
  status: 'DRAFT',
  channel: 'POS',
  storeId: 's1',
  storeCode: 'L1',
  terminalId: 't1',
  terminalCode: 'T1',
  cashSessionId: 'c1',
  warehouseId: 'w1',
  warehouseCode: 'D1',
  subtotal: 100,
  discountAmount: 0,
  surchargeAmount: 0,
  freightAmount: 0,
  totalAmount: 100,
  notes: null,
  items: [
    {
      id: 'item-1',
      productId: 'p1',
      productSku: 'SKU-1',
      productBarcode: '789',
      productName: 'Produto',
      description: null,
      quantity: 1,
      unitPrice: 100,
      discountAmount: 0,
      lineSubtotal: 100,
      lineTotal: 100,
    },
  ],
  canEdit: true,
  canConfirm: true,
  canCancel: true,
  canReceivePayment: true,
  canSuspend: true,
  version: 1,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const balanceDue100: SalePaymentBalance = {
  saleId: 'sale-1',
  saleNumber: 'V1',
  saleStatus: 'DRAFT',
  saleTotal: 100,
  confirmedPaid: 0,
  balanceDue: 100,
};

function mockBalanceAndList(balance: SalePaymentBalance, payments: PosPayment[] = []) {
  mockedCheckout.balance.mockResolvedValue({
    data: { data: balance, timestamp: '' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  });
  mockedCheckout.listPayments.mockResolvedValue({
    data: { data: payments, timestamp: '' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  });
  mockedCheckout.finalizeStatus.mockResolvedValue({
    data: {
      data: {
        readyToFinalize: balance.balanceDue <= 0,
        finalized: false,
        balanceDue: balance.balanceDue,
        saleTotal: balance.saleTotal,
        message: balance.balanceDue <= 0 ? 'Pronto' : 'Saldo pendente',
      },
      timestamp: '',
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  });
}

describe('PosPromptDialog (quantidade / desconto / suspensão)', () => {
  it('confirma quantidade digitada (F4)', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <PosPromptDialog
          open
          title="Alterar quantidade (F4)"
          label="Nova quantidade"
          initialValue="1"
          onClose={vi.fn()}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );
    const input = screen.getByLabelText(/nova quantidade/i);
    await user.clear(input);
    await user.type(input, '3');
    await user.click(screen.getByRole('button', { name: /confirmar/i }));
    expect(onConfirm).toHaveBeenCalledWith('3');
  });

  it('confirma valor de desconto sem calcular total no front', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <PosPromptDialog
          open
          title="Desconto"
          label="Valor do desconto (oficial na API)"
          onClose={vi.fn()}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );
    await user.type(screen.getByLabelText(/valor do desconto/i), '15,00');
    await user.click(screen.getByRole('button', { name: /confirmar/i }));
    expect(onConfirm).toHaveBeenCalledWith('15,00');
  });

    it('confirma valor de acréscimo sem calcular total no front', async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <ThemeProvider theme={appTheme}>
          <PosPromptDialog
            open
            title="Acréscimo da venda"
            label="Valor do acréscimo (oficial na API)"
            onClose={vi.fn()}
            onConfirm={onConfirm}
          />
        </ThemeProvider>,
      );
      await user.type(screen.getByLabelText(/valor do acréscimo/i), '5,50');
      await user.click(screen.getByRole('button', { name: /confirmar/i }));
      expect(onConfirm).toHaveBeenCalledWith('5,50');
    });

    it('confirma motivo de suspensão', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <PosPromptDialog
          open
          title="Suspender venda"
          label="Motivo"
          onClose={vi.fn()}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );
    await user.type(screen.getByLabelText(/^motivo$/i), 'cliente saiu');
    await user.keyboard('{Enter}');
    expect(onConfirm).toHaveBeenCalledWith('cliente saiu');
  });
});

describe('PosCustomerDialog (identificação)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('busca cliente na API e seleciona', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    mockedCustomers.list.mockResolvedValue({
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
            email: null,
            phone: null,
            mobile: null,
            birthDate: null,
            notes: null,
            stateRegistration: null,
            zipCode: null,
            street: null,
            number: null,
            complement: null,
            district: null,
            city: null,
            state: null,
            classification: null,
            registrationOrigin: 'ERP',
            commercialNotes: null,
            creditLimit: 0,
            delinquencyIndicator: false,
            blockedAt: null,
            blockedReason: null,
            allowQuoteWhenBlocked: true,
            municipalRegistration: null,
            usableForSale: true,
            usableForQuote: true,
            createdAt: '',
            updatedAt: '',
          },
        ],
        page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    render(
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <PosCustomerDialog open onClose={vi.fn()} onSelect={onSelect} />
        </GlobalErrorProvider>
      </ThemeProvider>,
    );

    await user.type(screen.getByLabelText(/nome ou documento/i), 'Maria');
    await waitFor(() => expect(mockedCustomers.list).toHaveBeenCalled());
    await user.click(await screen.findByText('Maria Silva'));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'cust-1', name: 'Maria Silva' }));
  });
});

describe('PosReceiveDialog (multi / offline / anti-duplo)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedCheckout.change.mockResolvedValue({
      data: {
        data: {
          saleId: 'sale-1',
          saleNumber: 'V1',
          saleTotal: 100,
          tenderedAmount: 100,
          changeAmount: 0,
        },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('bloqueia pagamento e finalização quando offline', async () => {
    mockBalanceAndList(balanceDue100);
    render(
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <PosReceiveDialog open sale={sale} online={false} onClose={vi.fn()} onPaid={vi.fn()} />
        </GlobalErrorProvider>
      </ThemeProvider>,
    );

    expect(await screen.findByTestId('pos-receive-offline')).toBeInTheDocument();
    expect(screen.getByTestId('pos-receive-add')).toBeDisabled();
    expect(screen.getByTestId('pos-receive-finalize')).toBeDisabled();
  });

  it('adiciona PIX e dinheiro (múltiplas formas) via API', async () => {
    const user = userEvent.setup();
    mockBalanceAndList(balanceDue100);
    mockedCheckout.addPayment.mockResolvedValue({
      data: {
        data: { id: 'pay-1', saleId: 'sale-1', method: 'PIX', amount: 40, status: 'CONFIRMED' },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    render(
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <PosReceiveDialog open sale={sale} online onClose={vi.fn()} onPaid={vi.fn()} />
        </GlobalErrorProvider>
      </ThemeProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('pos-receive-add')).toBeEnabled());
    await user.click(screen.getByLabelText(/forma/i));
    await user.click(await screen.findByRole('option', { name: /pix/i }));
    const amount = screen.getByTestId('pos-receive-amount');
    await user.clear(amount);
    await user.type(amount, '40');
    await user.click(screen.getByTestId('pos-receive-add'));
    await waitFor(() => expect(mockedCheckout.addPayment).toHaveBeenCalled());
    expect(mockedCheckout.addPayment.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ method: 'PIX', amount: 40 }),
    );
  });

  it('impede duplo envio de finalização (busy lock)', async () => {
    const user = userEvent.setup();
    let resolveFinalize: ((v: unknown) => void) | undefined;
    mockBalanceAndList(
      { ...balanceDue100, confirmedPaid: 100, balanceDue: 0 },
      [{ id: 'pay-1', saleId: 'sale-1', method: 'CASH', amount: 100, status: 'CONFIRMED' }],
    );
    mockedCheckout.finalize.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFinalize = resolve;
        }) as never,
    );

    render(
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <PosReceiveDialog open sale={sale} online onClose={vi.fn()} onPaid={vi.fn()} />
        </GlobalErrorProvider>
      </ThemeProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('pos-receive-finalize')).toBeEnabled());
    await user.click(screen.getByTestId('pos-receive-finalize'));
    expect(mockedCheckout.finalize).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('pos-receive-finalize')).toBeDisabled();
    resolveFinalize?.({
      data: {
        data: {
          sale: { ...sale, status: 'PAID' },
          total: 100,
          balanceDue: 0,
          changeTotal: 0,
          status: 'PAID',
          receiptNumber: 'R1',
          printData: null,
        },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {},
    });
  });
});
