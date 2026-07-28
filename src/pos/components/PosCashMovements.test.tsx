import { ThemeProvider } from '@mui/material';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { PosCashMovementDialog } from '@/pos/components/PosCashMovementDialog';
import { PosCashMovementsHistoryDialog } from '@/pos/components/PosCashMovementsHistoryDialog';
import type { CashMovement, CashPhysicalBalance } from '@/pos/types';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/pos/cashMovementsApi', () => ({
  cashMovementsApi: {
    reasons: vi.fn(),
    physicalBalance: vi.fn(),
    supply: vi.fn(),
    withdrawal: vi.fn(),
    list: vi.fn(),
    reverse: vi.fn(),
  },
}));

vi.mock('@/pos/cashMovementPrint', () => ({
  printCashMovementReceipt: vi.fn(),
}));

vi.mock('@/pos/posReceiptsApi', () => ({
  posReceiptsApi: {
    get: vi.fn(),
    print: vi.fn(),
    reprint: vi.fn(),
  },
  resolveLayout: () => 'THERMAL_80',
}));

vi.mock('@/pos/components/PosReceiptPreviewDialog', () => ({
  PosReceiptPreviewDialog: ({
    open,
    receipt,
  }: {
    open: boolean;
    receipt: { title?: string } | null;
  }) => (open && receipt ? <div data-testid="receipt-preview">{receipt.title ?? 'ok'}</div> : null),
}));

vi.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Op', permissions: [] },
    hasPermission: () => false,
    hasAnyPermission: () => false,
  }),
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { cashMovementsApi } from '@/pos/cashMovementsApi';
import { posReceiptsApi } from '@/pos/posReceiptsApi';

const mocked = vi.mocked(cashMovementsApi);
const receiptsMocked = vi.mocked(posReceiptsApi);

const balance: CashPhysicalBalance = {
  sessionId: 'sess-1',
  expectedPhysicalCash: 200,
  opening: 100,
  supplies: 120,
  withdrawals: 20,
  cashSales: 0,
  cashRefunds: 0,
  adjustmentsNet: 0,
};

const movement: CashMovement = {
  id: 'mov-1',
  cashSessionId: 'sess-1',
  type: 'SUPPLY',
  amount: 50,
  occurredAt: '2026-01-01T12:00:00Z',
  description: null,
  reason: null,
  reasonId: 'r1',
  reasonCode: 'SUP-01',
  reasonDescription: 'Fundo extra',
  notes: 'obs',
  executedById: 'u1',
  executedByName: 'Operador',
  authorizedById: null,
  authorizedByName: null,
  saleId: null,
  originType: null,
  originId: null,
  reversesMovementId: null,
  cashEffect: 'INCREASE',
  affectsPhysicalCash: true,
  createdAt: '2026-01-01T12:00:00Z',
};

function wrap(ui: ReactNode) {
  return render(
    <ThemeProvider theme={appTheme}>
      <GlobalErrorProvider>{ui}</GlobalErrorProvider>
    </ThemeProvider>,
  );
}

describe('PosCashMovementDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.reasons.mockResolvedValue({
      data: {
        data: [{ id: 'r1', code: 'SUP-01', description: 'Fundo extra', appliesTo: 'SUPPLY', active: true }],
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mocked.physicalBalance.mockResolvedValue({
      data: { data: balance, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('exibe saldo esperado da API e registra suprimento com idempotency', async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    mocked.supply.mockResolvedValue({
      data: { data: movement, timestamp: '' },
      status: 201,
      statusText: 'Created',
      headers: {},
      config: {} as never,
    });
    receiptsMocked.get.mockResolvedValue({
      data: {
        data: {
          type: 'CASH_SUPPLY',
          title: 'Comprovante de suprimento',
          nonFiscal: true,
          documentDisclaimer: 'DOCUMENTO NÃO FISCAL',
          footerMessage: 'Obrigado',
          issuedAt: '2026-01-01T00:00:00Z',
          suggestedLayout: 'THERMAL_80',
          reprint: false,
          items: [],
          payments: [],
          cashMovement: {
            id: movement.id,
            movementType: 'SUPPLY',
            amount: 50,
            occurredAt: '2026-01-01T00:00:00Z',
          },
        },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    wrap(
      <PosCashMovementDialog
        open
        kind="supply"
        cashSessionId="sess-1"
        onClose={vi.fn()}
        onDone={onDone}
      />,
    );

    expect(await screen.findByTestId('pos-cash-expected-balance')).toHaveTextContent('200');
    await user.clear(screen.getByTestId('pos-cash-amount'));
    await user.type(screen.getByTestId('pos-cash-amount'), '50');
    await user.type(screen.getByTestId('pos-cash-notes'), 'obs');
    await user.click(screen.getByTestId('pos-cash-confirm'));

    await waitFor(() => expect(mocked.supply).toHaveBeenCalled());
    expect(mocked.supply.mock.calls[0]?.[1]).toBeTruthy();
    expect(mocked.supply.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({ cashSessionId: 'sess-1', amount: 50, reasonId: 'r1' }),
    );
    expect(await screen.findByTestId('receipt-preview')).toHaveTextContent('Comprovante de suprimento');
    expect(onDone).not.toHaveBeenCalled();
  });

  it('solicita autorizador quando a API exige autorização na sangria', async () => {
    const user = userEvent.setup();
    mocked.reasons.mockResolvedValue({
      data: {
        data: [
          { id: 'w1', code: 'SAN-01', description: 'Sangria', appliesTo: 'WITHDRAWAL', active: true },
        ],
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mocked.withdrawal.mockRejectedValueOnce(
      new ApiClientError({
        timestamp: '',
        status: 422,
        error: 'Business',
        code: 'BUSINESS_RULE',
        message: 'Sangria acima do limite exige autorização (POS_AUTHORIZE_HIGH_WITHDRAWAL)',
        path: '/',
      }),
    );

    wrap(
      <PosCashMovementDialog
        open
        kind="withdrawal"
        cashSessionId="sess-1"
        onClose={vi.fn()}
        onDone={vi.fn()}
      />,
    );

    await screen.findByTestId('pos-cash-withdrawal-dialog');
    await user.type(screen.getByTestId('pos-cash-amount'), '900');
    await user.click(screen.getByTestId('pos-cash-confirm'));

    expect(await screen.findByTestId('pos-cash-authorizer')).toBeInTheDocument();
  });
});

describe('PosCashMovementsHistoryDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.list.mockResolvedValue({
      data: {
        data: [movement],
        page: { number: 0, size: 50, totalElements: 1, totalPages: 1 },
        timestamp: '',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mocked.physicalBalance.mockResolvedValue({
      data: { data: balance, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista histórico e saldo esperado oficiais da API', async () => {
    wrap(<PosCashMovementsHistoryDialog open cashSessionId="sess-1" onClose={vi.fn()} />);
    expect(await screen.findByTestId('pos-cash-history-balance')).toHaveTextContent('200');
    expect(screen.getByTestId('pos-cash-row-mov-1')).toHaveTextContent('Suprimento');
    expect(screen.getByTestId('pos-cash-row-mov-1')).toHaveTextContent('Operador');
    expect(mocked.list).toHaveBeenCalledWith('sess-1', 0, 100);
  });
});
