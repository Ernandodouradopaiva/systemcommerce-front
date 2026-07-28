import { describe, expect, it } from 'vitest';
import { buildReceiptHtml } from '@/pos/receiptPrint';
import type { PosReceipt } from '@/pos/posReceiptsApi';

const sample: PosReceipt = {
  type: 'SALE',
  title: 'Comprovante de venda',
  nonFiscal: true,
  documentDisclaimer: 'DOCUMENTO NÃO FISCAL',
  footerMessage: 'Obrigado pela preferência!',
  authenticationId: 'SC-SALE-000001',
  sequenceNo: 1,
  issuedAt: '2026-07-18T12:00:00Z',
  suggestedLayout: 'THERMAL_80',
  reprint: false,
  store: {
    id: 's1',
    code: 'L1',
    name: 'Loja Teste',
    document: '12.345.678/0001-99',
    addressLine: 'Rua A, 100 — Centro — Cidade/SP',
  },
  terminal: {
    id: 't1',
    code: 'TERM-01',
    number: 1,
    name: 'Caixa 1',
    printModel: 'THERMAL_80',
  },
  operator: { id: 'u1', name: 'Operador', username: 'op' },
  sale: {
    id: 'sale-1',
    saleNumber: 'V-1',
    receiptNumber: 'V-1',
    status: 'PAID',
    saleDate: '2026-07-18T12:00:00Z',
  },
  items: [
    {
      productName: 'Produto X',
      sku: 'SKU-X',
      quantity: 2,
      unitPrice: 10,
      discountAmount: 0,
      lineTotal: 20,
    },
  ],
  totals: {
    subtotal: 20,
    discountTotal: 0,
    surchargeTotal: 0,
    total: 20,
    confirmedPaid: 20,
    balanceDue: 0,
    changeTotal: 0,
  },
  payments: [
    {
      id: 'p1',
      method: 'CASH',
      status: 'CONFIRMED',
      amount: 20,
      appliedAmount: 20,
      changeAmount: 0,
    },
  ],
};

describe('receiptPrint', () => {
  it('monta layout 58mm e 80mm com dados oficiais e disclaimer não fiscal', () => {
    const html58 = buildReceiptHtml(sample, 'THERMAL_58');
    const html80 = buildReceiptHtml(sample, 'THERMAL_80');
    const htmlA4 = buildReceiptHtml(sample, 'A4');

    for (const html of [html58, html80, htmlA4]) {
      expect(html).toContain('DOCUMENTO NÃO FISCAL');
      expect(html).toContain('Loja Teste');
      expect(html).toContain('12.345.678/0001-99');
      expect(html).toContain('Produto X');
      expect(html).toContain('SC-SALE-000001');
      expect(html.toLowerCase()).not.toContain('documento fiscal');
    }
    expect(html58).toContain('58mm');
    expect(html80).toContain('80mm');
    expect(htmlA4).toContain('190mm');
  });
});
