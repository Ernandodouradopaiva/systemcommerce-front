import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { CashOpenPage } from '@/pos/CashOpenPage';
import { CashClosePage } from '@/pos/CashClosePage';
import type { CashConference, CashReconciliation, CashSession, PosTerminal } from '@/pos/types';

vi.mock('@/pos/posTerminalsApi', () => ({
  posTerminalsApi: {
    listAvailable: vi.fn(),
  },
}));

vi.mock('@/pos/cashSessionsApi', () => ({
  cashSessionsApi: {
    getCurrent: vi.fn(),
    open: vi.fn(),
    getById: vi.fn(),
    startClosing: vi.fn(),
    reconciliation: vi.fn(),
    conference: vi.fn(),
    close: vi.fn(),
    closingReceipt: vi.fn(),
  },
}));

vi.mock('@/pos/posReceiptsApi', () => ({
  posReceiptsApi: {
    get: vi.fn().mockRejectedValue(new Error('sem comprovante no teste')),
    print: vi.fn(),
    reprint: vi.fn(),
  },
  resolveLayout: () => 'THERMAL_80',
}));

vi.mock('@/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Operador Teste', email: 'op@test', login: 'op', roles: [], permissions: [] },
    hasPermission: () => true,
    hasAnyPermission: () => true,
  }),
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { cashSessionsApi } from '@/pos/cashSessionsApi';
import { posTerminalsApi } from '@/pos/posTerminalsApi';

const mockedCash = vi.mocked(cashSessionsApi);
const mockedTerminals = vi.mocked(posTerminalsApi);

const terminal: PosTerminal = {
  id: 'term-1',
  storeId: 'store-1',
  storeCode: 'LOJA-01',
  storeName: 'Loja Centro',
  warehouseId: 'wh-1',
  warehouseCode: 'DEP-01',
  warehouseName: 'Depósito',
  code: 'TERM-01',
  name: 'Caixa 1',
  terminalNumber: 1,
  status: 'ACTIVE',
  eligibleToOpenCashSession: true,
  active: true,
};

const openSession: CashSession = {
  id: 'sess-1',
  storeId: 'store-1',
  storeCode: 'LOJA-01',
  storeName: 'Loja Centro',
  terminalId: 'term-1',
  terminalCode: 'TERM-01',
  terminalNumber: 1,
  operatorId: 'u1',
  operatorName: 'Operador Teste',
  openedAt: '2026-01-01T10:00:00Z',
  closedAt: null,
  openingAmount: 100,
  status: 'OPEN',
  expectedAmount: null,
  countedAmount: null,
  differenceAmount: null,
  openingNotes: null,
  closingNotes: null,
  canStartClosing: true,
  canClose: true,
  canCancel: true,
  canRegisterMovement: true,
  version: 1,
  createdAt: '2026-01-01T10:00:00Z',
  updatedAt: '2026-01-01T10:00:00Z',
};

function wrap(ui: ReactNode, path = '/pdv/caixa/abertura') {
  return render(
    <ThemeProvider theme={appTheme}>
      <GlobalErrorProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/pdv/caixa/abertura" element={ui} />
            <Route path="/pdv/caixa/fechamento" element={ui} />
            <Route path="/pdv" element={<div>PDV</div>} />
          </Routes>
        </MemoryRouter>
      </GlobalErrorProvider>
    </ThemeProvider>,
  );
}

describe('CashOpenPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockedTerminals.listAvailable.mockResolvedValue({
      data: {
        data: [terminal],
        page: { number: 0, size: 50, totalElements: 1, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00Z',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mockedCash.getCurrent.mockRejectedValue({ status: 404, message: 'not found', name: 'ApiClientError' });
  });

  it('exibe formulário e abre caixa via API redirecionando ao PDV', async () => {
    const user = userEvent.setup();
    const { ApiClientError } = await import('@/utils/errors');
    mockedCash.getCurrent.mockRejectedValue(
      new ApiClientError({
        timestamp: '',
        status: 404,
        error: 'Not Found',
        code: 'NOT_FOUND',
        message: 'Sem sessão',
        path: '/',
      }),
    );
    mockedCash.open.mockResolvedValue({
      data: { data: openSession, timestamp: '2026-01-01T00:00:00Z' },
      status: 201,
      statusText: 'Created',
      headers: {},
      config: {} as never,
    });

    wrap(<CashOpenPage />);
    expect(await screen.findByTestId('cash-open-form')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Operador Teste')).toBeInTheDocument();
    expect(screen.getByDisplayValue(/LOJA-01/)).toBeInTheDocument();
    expect(screen.getByDisplayValue(/DEP-01/)).toBeInTheDocument();

    await user.clear(screen.getByTestId('cash-open-amount'));
    await user.type(screen.getByTestId('cash-open-amount'), '150,00');
    await user.click(screen.getByTestId('cash-open-confirm'));

    await screen.findByText('PDV');
    expect(mockedCash.open).toHaveBeenCalledWith(
      expect.objectContaining({ terminalId: 'term-1', openingAmount: 150 }),
    );
  });
});

describe('CashClosePage', () => {
  beforeEach(() => {
    localStorage.setItem('systemcommerce.pos.terminalId', 'term-1');
    vi.clearAllMocks();
  });

  it('carrega resumo da API e exibe valores esperados sem calcular no client', async () => {
    const recon: CashReconciliation = {
      sessionId: 'sess-1',
      status: 'CLOSING',
      openingAmount: 100,
      supplies: 20,
      withdrawals: 10,
      salesReceived: 200,
      cancellations: 0,
      refunds: 5,
      byPaymentMethod: [
        { method: 'CASH', amount: 80 },
        { method: 'PIX', amount: 120 },
      ],
      expectedCash: 190,
      expectedGeneral: 310,
    };

    mockedCash.getCurrent.mockResolvedValue({
      data: { data: openSession, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mockedCash.startClosing.mockResolvedValue({
      data: { data: { ...openSession, status: 'CLOSING' }, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mockedCash.reconciliation.mockResolvedValue({
      data: { data: recon, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    wrap(<CashClosePage />, '/pdv/caixa/fechamento');
    expect(await screen.findByTestId('cash-close-summary')).toBeInTheDocument();
    expect(screen.getByText('Valores esperados (API)')).toBeInTheDocument();
    expect(mockedCash.reconciliation).toHaveBeenCalled();
    // Exibe expectedCash da API (190), não inventado no front
    expect(screen.getByTestId('cash-close-summary').textContent).toMatch(/190/);
  });

  it('envia conferência e exibe diferença oficial da API', async () => {
    const user = userEvent.setup();
    const recon: CashReconciliation = {
      sessionId: 'sess-1',
      status: 'CLOSING',
      openingAmount: 100,
      supplies: 0,
      withdrawals: 0,
      salesReceived: 0,
      cancellations: 0,
      refunds: 0,
      byPaymentMethod: [],
      expectedCash: 100,
      expectedGeneral: 100,
    };
    const conference: CashConference = {
      ...recon,
      salesCount: 0,
      cancelledSalesCount: 0,
      countedAmount: 90,
      differenceAmount: -10,
      requiresJustification: true,
      byPaymentMethod: [
        { method: 'CASH', expectedAmount: 100, countedAmount: 90, differenceAmount: -10 },
        { method: 'PIX', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'DEBIT_CARD', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'CREDIT_CARD', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'TRANSFER', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'BANK_SLIP', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'VOUCHER', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
        { method: 'OTHER', expectedAmount: 0, countedAmount: 0, differenceAmount: 0 },
      ],
    };

    mockedCash.getCurrent.mockResolvedValue({
      data: { data: { ...openSession, status: 'CLOSING' }, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mockedCash.reconciliation.mockResolvedValue({
      data: { data: recon, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
    mockedCash.conference.mockResolvedValue({
      data: { data: conference, timestamp: '' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });

    wrap(<CashClosePage />, '/pdv/caixa/fechamento');
    await screen.findByTestId('cash-close-summary');
    await user.click(screen.getByRole('button', { name: /informar contagem/i }));
    await screen.findByTestId('cash-close-count');
    await user.clear(screen.getByTestId('cash-count-CASH'));
    await user.type(screen.getByTestId('cash-count-CASH'), '90');
    await user.click(screen.getByRole('button', { name: /enviar conferência/i }));

    expect(await screen.findByTestId('cash-close-conference')).toBeInTheDocument();
    expect(mockedCash.conference).toHaveBeenCalledWith(
      'sess-1',
      expect.objectContaining({ countedAmount: 90 }),
      expect.any(String),
    );
    expect(screen.getByTestId('cash-close-conference').textContent).toMatch(/-10|−10|10/);
  });
});
