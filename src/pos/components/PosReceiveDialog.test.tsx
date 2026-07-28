import { ThemeProvider } from '@mui/material';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { PosReceiveDialog } from '@/pos/components/PosReceiveDialog';
import type { PosPayment, PosSale, SalePaymentBalance } from '@/pos/types';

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

import { posCheckoutApi } from '@/pos/posCheckoutApi';

const mocked = vi.mocked(posCheckoutApi);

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
  items: [],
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

const balanceDue0: SalePaymentBalance = {
  ...balanceDue100,
  confirmedPaid: 100,
  balanceDue: 0,
};

function mockBalanceAndList(balance: SalePaymentBalance, payments: PosPayment[] = []) {
  mocked.balance.mockResolvedValue({
    data: { data: balance, timestamp: '' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  });
  mocked.listPayments.mockResolvedValue({
    data: { data: payments, timestamp: '' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  });
  mocked.finalizeStatus.mockResolvedValue({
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

function renderDialog() {
  return render(
    <ThemeProvider theme={appTheme}>
      <GlobalErrorProvider>
        <PosReceiveDialog open sale={sale} onClose={vi.fn()} onPaid={vi.fn()} />
      </GlobalErrorProvider>
    </ThemeProvider>,
  );
}

describe('PosReceiveDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBalanceAndList(balanceDue100);
  });

  it('exibe total e saldo oficiais da API', async () => {
    renderDialog();
    const totals = await screen.findByTestId('pos-receive-totals');
    expect(totals).toHaveTextContent('100');
    expect(mocked.balance).toHaveBeenCalledWith('sale-1');
    expect(mocked.listPayments).toHaveBeenCalled();
  });

  it('consulta troco na API ao informar valor recebido', async () => {
    const user = userEvent.setup();
    mocked.change.mockResolvedValue({
      data: {
        data: {
          saleId: 'sale-1',
          saleNumber: 'V1',
          saleTotal: 100,
          tenderedAmount: 150,
          changeAmount: 50,
        },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    renderDialog();
    await screen.findByTestId('pos-receive-dialog');
    const tendered = await screen.findByTestId('pos-receive-tendered');
    await user.clear(tendered);
    await user.type(tendered, '150');

    await waitFor(() => {
      expect(mocked.change).toHaveBeenCalledWith('sale-1', 150);
    });
    expect(await screen.findByTestId('pos-receive-change')).toHaveTextContent('50');
  });

  it('adiciona pagamento com idempotency e bloqueia finalizar com saldo', async () => {
    const user = userEvent.setup();
    mocked.addPayment.mockResolvedValue({
      data: {
        data: {
          id: 'pay-1',
          saleId: 'sale-1',
          method: 'CASH',
          amount: 100,
          status: 'CONFIRMED',
          changeAmount: 0,
        },
        timestamp: '',
      },
      status: 201,
      statusText: 'Created',
      headers: {},
      config: {} as never,
    });

    renderDialog();
    expect(await screen.findByTestId('pos-receive-finalize')).toBeDisabled();
    expect(screen.getByText(/Finalização bloqueada/i)).toBeInTheDocument();

    await user.click(screen.getByTestId('pos-receive-add'));
    await waitFor(() => expect(mocked.addPayment).toHaveBeenCalled());
    const key = mocked.addPayment.mock.calls[0]?.[2];
    expect(typeof key).toBe('string');
    expect(key!.length).toBeGreaterThan(5);
    expect(mocked.addPayment.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ method: 'CASH', amount: 100 }),
    );
  });

  it('finaliza e imprime printData oficial da API', async () => {
    const user = userEvent.setup();
    const onPaid = vi.fn();
    mockBalanceAndList(balanceDue0, [
      { id: 'pay-1', saleId: 'sale-1', method: 'CASH', amount: 100, status: 'CONFIRMED' },
    ]);
    mocked.finalize.mockResolvedValue({
      data: {
        data: {
          sale: { ...sale, status: 'PAID', totalAmount: 100 },
          total: 100,
          balanceDue: 0,
          changeTotal: 0,
          status: 'PAID',
          receiptNumber: 'R1',
          printData: {
            type: 'SALE',
            title: 'Comprovante de venda',
            nonFiscal: true,
            documentDisclaimer: 'DOCUMENTO NÃO FISCAL',
            footerMessage: 'Obrigado',
            issuedAt: '2026-01-01T00:00:00Z',
            suggestedLayout: 'THERMAL_80',
            reprint: false,
            items: [],
            payments: [],
            sale: {
              id: 'sale-1',
              saleNumber: 'V1',
              receiptNumber: 'V1',
              status: 'PAID',
              saleDate: '2026-01-01T00:00:00Z',
            },
            totals: {
              subtotal: 100,
              discountTotal: 0,
              surchargeTotal: 0,
              total: 100,
              confirmedPaid: 100,
              balanceDue: 0,
              changeTotal: 0,
            },
          },
        },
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
          <PosReceiveDialog open sale={sale} onClose={vi.fn()} onPaid={onPaid} />
        </GlobalErrorProvider>
      </ThemeProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('pos-receive-finalize')).toBeEnabled());
    await user.click(screen.getByTestId('pos-receive-finalize'));
    await waitFor(() => expect(mocked.finalize).toHaveBeenCalled());
    expect(await screen.findByTestId('receipt-preview')).toHaveTextContent('Comprovante de venda');
    expect(onPaid).toHaveBeenCalled();
  });
});
