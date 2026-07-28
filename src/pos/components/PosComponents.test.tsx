import type { ReactElement } from 'react';
import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { PosBarcodeInput } from '@/pos/components/PosBarcodeInput';
import { PosItemList } from '@/pos/components/PosItemList';
import { PosSummary } from '@/pos/components/PosSummary';
import { DEFAULT_POS_OPERATOR_PREFS } from '@/pos/posOperatorPrefs';
import type { PosSale, PosSaleItem } from '@/pos/types';

function wrap(ui: ReactElement) {
  return render(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);
}

const prefs = { ...DEFAULT_POS_OPERATOR_PREFS, soundEnabled: false };

const item: PosSaleItem = {
  id: 'item-1',
  productId: 'p1',
  productSku: 'SKU-1',
  productBarcode: '789',
  productName: 'Produto Teste',
  description: null,
  quantity: 2,
  unitPrice: 10,
  discountAmount: 1,
  lineSubtotal: 20,
  lineTotal: 19,
};

const sale: PosSale = {
  id: 'sale-1',
  saleNumber: 'V0001',
  customerId: null,
  customerName: null,
  sellerId: 'u1',
  sellerName: 'Op',
  saleDate: '2026-01-01T00:00:00Z',
  status: 'DRAFT',
  channel: 'POS',
  storeId: 's1',
  storeCode: 'LOJA-01',
  terminalId: 't1',
  terminalCode: 'TERM-01',
  cashSessionId: 'c1',
  warehouseId: 'w1',
  warehouseCode: 'DEP-01',
  subtotal: 20,
  discountAmount: 1,
  surchargeAmount: 0,
  freightAmount: 0,
  totalAmount: 19,
  notes: null,
  items: [item],
  canEdit: true,
  canConfirm: true,
  canCancel: true,
  canReceivePayment: true,
  canSuspend: true,
  version: 3,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('PosSummary', () => {
  it('exibe somente totais oficiais da API sem recalcular', () => {
    wrap(<PosSummary sale={sale} />);
    expect(screen.getByTestId('pos-summary')).toHaveTextContent('R$');
    expect(screen.getByTestId('pos-summary')).toHaveTextContent('19');
    expect(screen.getByText('Total').parentElement).toHaveTextContent(/19/);
  });
});

describe('PosItemList', () => {
  it('seleciona item ao clicar', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    wrap(
      <PosItemList items={[item]} selectedItemId={null} onSelect={onSelect} />,
    );
    await user.click(screen.getByTestId('pos-item-item-1'));
    expect(onSelect).toHaveBeenCalledWith('item-1');
  });

  it('navega itens com teclado', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const item2 = { ...item, id: 'item-2', productName: 'Outro' };
    wrap(
      <PosItemList
        items={[item, item2]}
        selectedItemId="item-1"
        onSelect={onSelect}
      />,
    );
    const list = screen.getByTestId('pos-item-list');
    list.focus();
    await user.keyboard('{ArrowDown}');
    expect(onSelect).toHaveBeenCalledWith('item-2');
  });
});

describe('PosBarcodeInput', () => {
  it('leitura normal: Enter finaliza e envia código', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    wrap(
      <PosBarcodeInput
        value="789123"
        onChange={onChange}
        onSubmitBarcode={onSubmit}
        onFindProduct={vi.fn()}
        onFindCustomer={vi.fn()}
        prefs={prefs}
      />,
    );
    const input = screen.getByTestId('pos-barcode-input');
    input.focus();
    await user.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('789123');
  });

  it('envia código no Incluir e impede submit vazio', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { rerender } = wrap(
      <PosBarcodeInput
        value=""
        onChange={vi.fn()}
        onSubmitBarcode={onSubmit}
        onFindProduct={vi.fn()}
        onFindCustomer={vi.fn()}
        prefs={prefs}
      />,
    );
    expect(screen.getByRole('button', { name: /incluir/i })).toBeDisabled();

    rerender(
      <ThemeProvider theme={appTheme}>
        <PosBarcodeInput
          value="789123"
          onChange={vi.fn()}
          onSubmitBarcode={onSubmit}
          onFindProduct={vi.fn()}
          onFindCustomer={vi.fn()}
          prefs={prefs}
        />
      </ThemeProvider>,
    );
    expect(screen.getByRole('button', { name: /incluir/i })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: /incluir/i }));
    expect(onSubmit).toHaveBeenCalledWith('789123');
  });

  it('protege contra envio duplicado na janela configurada', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    wrap(
      <PosBarcodeInput
        value="DUP-1"
        onChange={vi.fn()}
        onSubmitBarcode={onSubmit}
        onFindProduct={vi.fn()}
        onFindCustomer={vi.fn()}
        prefs={{ ...prefs, duplicateGuardMs: 5000 }}
      />,
    );
    await user.click(screen.getByTestId('pos-barcode-submit'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await user.click(screen.getByTestId('pos-barcode-submit'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/duplicada/i)).toBeInTheDocument();
  });
});
