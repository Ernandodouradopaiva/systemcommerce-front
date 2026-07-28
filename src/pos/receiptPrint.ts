import { PAYMENT_METHOD_LABEL } from '@/pos/posLabels';
import type { PosReceipt, ReceiptPrintLayout } from '@/pos/posReceiptsApi';
import { formatMoney, formatQuantity } from '@/utils/format';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtDate(iso?: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR');
}

function widthCss(layout: ReceiptPrintLayout): string {
  if (layout === 'THERMAL_58') return '58mm';
  if (layout === 'THERMAL_80') return '80mm';
  return '190mm';
}

function fontSize(layout: ReceiptPrintLayout): string {
  if (layout === 'THERMAL_58') return '10px';
  if (layout === 'THERMAL_80') return '11px';
  return '13px';
}

/** Monta HTML do comprovante oficial (sem recalcular valores). */
export function buildReceiptHtml(receipt: PosReceipt, layout: ReceiptPrintLayout): string {
  const store = receipt.store;
  const terminal = receipt.terminal;
  const operator = receipt.operator;
  const customer = receipt.customer;
  const sale = receipt.sale;
  const totals = receipt.totals;
  const width = widthCss(layout);
  const fs = fontSize(layout);

  const header = `
    <div class="center bold">${escapeHtml(store?.name ?? 'SystemCommerce')}</div>
    ${store?.tradeName ? `<div class="center muted">${escapeHtml(store.tradeName)}</div>` : ''}
    ${store?.document ? `<div class="center">CNPJ ${escapeHtml(store.document)}</div>` : ''}
    ${store?.addressLine ? `<div class="center muted">${escapeHtml(store.addressLine)}</div>` : ''}
    ${store?.phone ? `<div class="center muted">Tel. ${escapeHtml(store.phone)}</div>` : ''}
    <div class="sep"></div>
    <div class="center bold">${escapeHtml(receipt.title)}</div>
    ${receipt.nonFiscal ? `<div class="center disclaimer">${escapeHtml(receipt.documentDisclaimer)}</div>` : ''}
    <div class="sep"></div>
  `;

  const meta = `
    <div>Terminal: ${escapeHtml(terminal?.code ?? '—')}${terminal?.number != null ? ` (#${terminal.number})` : ''}</div>
    <div>Operador: ${escapeHtml(operator?.name ?? '—')}</div>
    <div>Data: ${fmtDate(sale?.saleDate ?? receipt.issuedAt)}</div>
    ${sale ? `<div>Venda: ${escapeHtml(sale.saleNumber)}</div>` : ''}
    ${customer ? `<div>Cliente: ${escapeHtml(customer.name)}${customer.document ? ` · ${escapeHtml(customer.document)}` : ''}</div>` : ''}
    ${receipt.reprint ? `<div class="bold">2ª VIA · ${escapeHtml(receipt.reprintReason ?? '')}</div>` : ''}
    <div class="sep"></div>
  `;

  const items =
    receipt.items?.length > 0
      ? `
    <table>
      <thead><tr><th>Item</th><th class="r">Qtd</th><th class="r">Preço</th><th class="r">Total</th></tr></thead>
      <tbody>
        ${receipt.items
          .map(
            (i) => `
          <tr>
            <td>${escapeHtml(i.productName)}${Number(i.discountAmount) > 0 ? `<div class="muted">Desc. ${formatMoney(i.discountAmount)}</div>` : ''}</td>
            <td class="r">${formatQuantity(i.quantity)}</td>
            <td class="r">${formatMoney(i.unitPrice)}</td>
            <td class="r">${formatMoney(i.lineTotal)}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>
    <div class="sep"></div>`
      : '';

  const totalsBlock = totals
    ? `
    <table>
      <tr><td>Subtotal</td><td class="r">${formatMoney(totals.subtotal)}</td></tr>
      <tr><td>Descontos</td><td class="r">${formatMoney(totals.discountTotal)}</td></tr>
      <tr><td>Acréscimos</td><td class="r">${formatMoney(totals.surchargeTotal)}</td></tr>
      <tr><td class="bold">Total</td><td class="r bold">${formatMoney(totals.total)}</td></tr>
      <tr><td>Pago</td><td class="r">${formatMoney(totals.confirmedPaid)}</td></tr>
      <tr><td>Troco</td><td class="r">${formatMoney(totals.changeTotal)}</td></tr>
    </table>
    <div class="sep"></div>`
    : '';

  const payments =
    receipt.payments?.length > 0
      ? `
    <div class="bold">Pagamentos</div>
    <table>
      ${receipt.payments
        .map(
          (p) => `
        <tr>
          <td>${PAYMENT_METHOD_LABEL[p.method as keyof typeof PAYMENT_METHOD_LABEL] ?? p.method}</td>
          <td class="r">${formatMoney(p.appliedAmount ?? p.amount)}</td>
        </tr>
        ${p.changeAmount && Number(p.changeAmount) > 0 ? `<tr><td class="muted">Troco</td><td class="r muted">${formatMoney(p.changeAmount)}</td></tr>` : ''}
      `,
        )
        .join('')}
    </table>
    <div class="sep"></div>`
      : '';

  const paymentDetail = receipt.paymentDetail
    ? `
    <div class="bold">Pagamento</div>
    <table>
      <tr><td>Forma</td><td class="r">${PAYMENT_METHOD_LABEL[receipt.paymentDetail.method as keyof typeof PAYMENT_METHOD_LABEL] ?? receipt.paymentDetail.method}</td></tr>
      <tr><td>Valor</td><td class="r">${formatMoney(receipt.paymentDetail.appliedAmount ?? receipt.paymentDetail.amount)}</td></tr>
      ${receipt.paymentDetail.authorizationCode ? `<tr><td>Autorização</td><td class="r">${escapeHtml(receipt.paymentDetail.authorizationCode)}</td></tr>` : ''}
      ${receipt.paymentDetail.nsu ? `<tr><td>NSU</td><td class="r">${escapeHtml(receipt.paymentDetail.nsu)}</td></tr>` : ''}
    </table>
    <div class="sep"></div>`
    : '';

  const movement = receipt.cashMovement
    ? `
    <table>
      <tr><td>Tipo</td><td class="r">${escapeHtml(receipt.cashMovement.movementType)}</td></tr>
      <tr><td>Valor</td><td class="r bold">${formatMoney(receipt.cashMovement.amount)}</td></tr>
      <tr><td>Motivo</td><td class="r">${escapeHtml(receipt.cashMovement.reason || '—')}</td></tr>
      <tr><td>Operador</td><td class="r">${escapeHtml(receipt.cashMovement.executedByName || '—')}</td></tr>
      ${receipt.cashMovement.authorizedByName ? `<tr><td>Autorizador</td><td class="r">${escapeHtml(receipt.cashMovement.authorizedByName)}</td></tr>` : ''}
      ${receipt.cashMovement.expectedPhysicalCashAfter != null ? `<tr><td>Saldo físico (API)</td><td class="r">${formatMoney(receipt.cashMovement.expectedPhysicalCashAfter)}</td></tr>` : ''}
      <tr><td>Quando</td><td class="r">${fmtDate(receipt.cashMovement.occurredAt)}</td></tr>
    </table>
    <div class="sep"></div>`
    : '';

  const sessionClose = receipt.sessionClose
    ? `
    <table>
      <tr><td>Abertura</td><td class="r">${fmtDate(receipt.sessionClose.openedAt)}</td></tr>
      <tr><td>Fechamento</td><td class="r">${fmtDate(receipt.sessionClose.closedAt)}</td></tr>
      <tr><td>Valor inicial</td><td class="r">${formatMoney(receipt.sessionClose.openingAmount)}</td></tr>
      <tr><td>Suprimentos</td><td class="r">${formatMoney(receipt.sessionClose.supplies)}</td></tr>
      <tr><td>Sangrias</td><td class="r">${formatMoney(receipt.sessionClose.withdrawals)}</td></tr>
      <tr><td>Recebimentos</td><td class="r">${formatMoney(receipt.sessionClose.salesReceived)}</td></tr>
      <tr><td>Estornos</td><td class="r">${formatMoney(receipt.sessionClose.refunds)}</td></tr>
      <tr><td>Vendas / canc.</td><td class="r">${receipt.sessionClose.salesCount} / ${receipt.sessionClose.cancelledSalesCount}</td></tr>
      <tr><td>Esperado</td><td class="r">${formatMoney(receipt.sessionClose.expectedCash)}</td></tr>
      <tr><td>Contado</td><td class="r">${formatMoney(receipt.sessionClose.countedAmount)}</td></tr>
      <tr><td class="bold">Diferença</td><td class="r bold">${formatMoney(receipt.sessionClose.differenceAmount)}</td></tr>
    </table>
    ${
      receipt.sessionClose.byPaymentMethod?.length
        ? `<div class="bold" style="margin-top:6px">Por forma</div><table>${receipt.sessionClose.byPaymentMethod
            .map(
              (m) =>
                `<tr><td>${PAYMENT_METHOD_LABEL[m.method as keyof typeof PAYMENT_METHOD_LABEL] ?? m.method}</td><td class="r">${formatMoney(m.amount)}</td></tr>`,
            )
            .join('')}</table>`
        : ''
    }
    ${receipt.sessionClose.closingNotes ? `<p><strong>Obs.:</strong> ${escapeHtml(receipt.sessionClose.closingNotes)}</p>` : ''}
    <div class="sep"></div>`
    : '';

  const cancellation = receipt.cancellation
    ? `
    <table>
      <tr><td>Venda</td><td class="r">${escapeHtml(receipt.cancellation.saleNumber)}</td></tr>
      <tr><td>Status</td><td class="r">${escapeHtml(receipt.cancellation.status || '—')}</td></tr>
      <tr><td>Motivo</td><td class="r">${escapeHtml(receipt.cancellation.reason || '—')}</td></tr>
      <tr><td>Solicitante</td><td class="r">${escapeHtml(receipt.cancellation.requestedByName || '—')}</td></tr>
      <tr><td>Autorizador</td><td class="r">${escapeHtml(receipt.cancellation.authorizedByName || '—')}</td></tr>
      <tr><td>Executado</td><td class="r">${fmtDate(receipt.cancellation.executedAt)}</td></tr>
    </table>
    ${
      receipt.cancellation.refunds?.length
        ? `<div class="bold">Estornos</div><table>${receipt.cancellation.refunds
            .map(
              (r) =>
                `<tr><td>${escapeHtml(r.method || r.status || '—')}</td><td class="r">${formatMoney(r.amount)}</td></tr>`,
            )
            .join('')}</table>`
        : ''
    }
    <div class="sep"></div>`
    : '';

  const footer = `
    <div class="center muted">${escapeHtml(receipt.footerMessage || '')}</div>
    ${receipt.authenticationId ? `<div class="center muted">Autenticação: ${escapeHtml(receipt.authenticationId)}</div>` : ''}
    ${receipt.sequenceNo != null ? `<div class="center muted">Seq. ${receipt.sequenceNo}</div>` : ''}
    ${receipt.copies && receipt.copies > 1 ? `<div class="center muted">Vias: ${receipt.copies}</div>` : ''}
    ${receipt.nonFiscal ? `<div class="center disclaimer">${escapeHtml(receipt.documentDisclaimer)}</div>` : ''}
  `;

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"/>
<title>${escapeHtml(receipt.title)}</title>
<style>
  @page { margin: ${layout === 'A4' ? '12mm' : '2mm'}; size: ${layout === 'A4' ? 'A4' : 'auto'}; }
  body {
    font-family: "Courier New", Courier, monospace;
    font-size: ${fs};
    color: #111;
    margin: 0 auto;
    padding: ${layout === 'A4' ? '16px' : '4px'};
    width: ${width};
    max-width: 100%;
  }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .muted { color: #444; font-size: 0.92em; }
  .disclaimer { font-weight: 700; letter-spacing: 0.02em; margin: 4px 0; }
  .sep { border-top: 1px dashed #333; margin: 6px 0; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 2px 0; vertical-align: top; }
  th { text-align: left; border-bottom: 1px solid #ccc; }
  .r { text-align: right; white-space: nowrap; }
</style></head><body>
  ${header}
  ${meta}
  ${items}
  ${totalsBlock}
  ${payments}
  ${paymentDetail}
  ${movement}
  ${sessionClose}
  ${cancellation}
  ${footer}
</body></html>`;
}

export function openReceiptPreview(receipt: PosReceipt, layout: ReceiptPrintLayout): Window | null {
  const html = buildReceiptHtml(receipt, layout);
  const win = window.open('', '_blank', 'noopener,noreferrer,width=480,height=720');
  if (!win) return null;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return win;
}

/** Abre janela e dispara impressão do navegador. */
export function printReceiptBrowser(receipt: PosReceipt, layout: ReceiptPrintLayout): void {
  const win = openReceiptPreview(receipt, layout);
  if (!win) return;
  const trigger = () => {
    try {
      win.focus();
      win.print();
    } catch {
      /* popup blockers / closed */
    }
  };
  if (win.document.readyState === 'complete') {
    setTimeout(trigger, 50);
  } else {
    win.onload = () => setTimeout(trigger, 50);
  }
}
