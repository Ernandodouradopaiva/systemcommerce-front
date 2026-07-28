import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { PosHeader } from '@/pos/components/PosHeader';
import { PosSellerDialog } from '@/pos/components/PosSellerDialog';
import type { CashSession } from '@/pos/types';
import type { Seller } from '@/sales/types';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  };
});

const session: CashSession = {
  id: 'cash-1',
  storeId: 'store-1',
  storeCode: 'LJ01',
  storeName: 'Loja Centro',
  terminalId: 'term-1',
  terminalCode: 'T01',
  terminalNumber: 1,
  operatorId: 'op-1',
  operatorName: 'Maria Operadora',
  openedAt: new Date().toISOString(),
  closedAt: null,
  openingAmount: 100,
  status: 'OPEN',
  expectedAmount: null,
  countedAmount: null,
  differenceAmount: null,
  openingNotes: null,
  closingNotes: null,
  canStartClosing: true,
  canClose: false,
  canCancel: false,
  canRegisterMovement: true,
  version: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function wrap(ui: ReactNode) {
  return render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);
}

describe('PDV contexto multilojas', () => {
  it('exibe loja, terminal, caixa, depósito, operador e vendedor iguais', () => {
    wrap(
      <PosHeader
        session={session}
        organizationLabel="Organização"
        operatorName="Maria Operadora"
        sellerName="Maria Operadora"
        sellerDiffersFromOperator={false}
        warehouseCode="DEP01"
        online
        now={new Date('2026-07-18T15:00:00')}
        fullscreen={false}
        onToggleFullscreen={() => undefined}
        onOpenShortcuts={() => undefined}
      />,
    );

    expect(screen.getByText(/LJ01 — Loja Centro/)).toBeInTheDocument();
    expect(screen.getByText(/Term\. T01/)).toBeInTheDocument();
    expect(screen.getByText(/Caixa 1/)).toBeInTheDocument();
    expect(screen.getByText(/Dep\. DEP01/)).toBeInTheDocument();
    expect(screen.getByText(/Op\. Maria Operadora/)).toBeInTheDocument();
    expect(screen.getByText(/Vend\. Maria Operadora/)).toBeInTheDocument();
    expect(screen.getByText('Organização')).toBeInTheDocument();
  });

  it('destaca quando operador e vendedor são diferentes', () => {
    wrap(
      <PosHeader
        session={session}
        operatorName="Maria Operadora"
        sellerName="João Vendedor"
        sellerDiffersFromOperator
        online
        now={new Date()}
        fullscreen={false}
        onToggleFullscreen={() => undefined}
        onOpenShortcuts={() => undefined}
      />,
    );

    const sellerChip = screen.getByText(/Vend\. João Vendedor/);
    expect(sellerChip.closest('.MuiChip-root')).toHaveClass('MuiChip-colorWarning');
  });

  it('lista apenas vendedores autorizados da loja (não mistura outras lojas)', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const sellers: Seller[] = [
      {
        id: 'seller-1',
        employeeId: 'emp-1',
        employeeName: 'João Vendedor',
        employeeRegistration: 'R1',
        sellerCode: 'V001',
        status: 'ACTIVE',
        maxDiscountPercent: 5,
        allowsExternalSale: false,
        allowsOtherStores: false,
      } as Seller,
    ];

    wrap(
      <PosSellerDialog
        open
        sellers={sellers}
        selectedSellerProfileId={null}
        onClose={() => undefined}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText(/V001 — João Vendedor/)).toBeInTheDocument();
    expect(screen.queryByText(/outra loja/i)).not.toBeInTheDocument();
    await user.click(screen.getByText(/V001 — João Vendedor/));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'seller-1' }));
  });

  it('mostra mensagem quando nenhum vendedor autorizado (ex.: vendedor só de outra loja)', () => {
    wrap(
      <PosSellerDialog
        open
        sellers={[]}
        onClose={() => undefined}
        onSelect={() => undefined}
      />,
    );
    expect(screen.getByText(/Nenhum vendedor autorizado para esta loja/)).toBeInTheDocument();
  });

  it('diferencia dois caixas da mesma loja pelo número do terminal', () => {
    const session2 = { ...session, id: 'cash-2', terminalCode: 'T02', terminalNumber: 2 };
    wrap(
      <PosHeader
        session={session2}
        operatorName="Op"
        sellerName="Op"
        online
        now={new Date()}
        fullscreen={false}
        onToggleFullscreen={() => undefined}
        onOpenShortcuts={() => undefined}
      />,
    );
    expect(screen.getByText(/Term\. T02/)).toBeInTheDocument();
    expect(screen.getByText(/Caixa 2/)).toBeInTheDocument();
    expect(screen.getByText(/LJ01 — Loja Centro/)).toBeInTheDocument();
  });
});
