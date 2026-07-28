import type { CashClosingReceipt } from '@/pos/types';
import { PAYMENT_METHOD_LABEL } from '@/pos/posLabels';
import { formatMoney } from '@/utils/format';

/**
 * @deprecated Preferir `posReceiptsApi` + `receiptPrint` / `PosReceiptPreviewDialog`.
 * Mantido para testes e contingência com payload legado de fechamento.
 */
export function printCashClosingReceipt(receipt: CashClosingReceipt): void {
  const methods = receipt.byPaymentMethod
    .map(
      (m) =>
        `<tr><td>${PAYMENT_METHOD_LABEL[m.method] ?? m.method}</td><td style="text-align:right">${formatMoney(m.amount)}</td></tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>${receipt.receiptTitle}</title>
<style>
  body{font-family:"Courier New",monospace;padding:24px;color:#142424}
  h1{font-size:18px;margin:0 0 8px}
  table{width:100%;border-collapse:collapse;margin-top:12px}
  td{padding:4px 0;border-bottom:1px solid #ddd;font-size:13px}
</style></head><body>
  <h1>${receipt.receiptTitle}</h1>
  <div class="disclaimer"><strong>DOCUMENTO NÃO FISCAL</strong></div>
  <div>${receipt.storeCode} — ${receipt.storeName}</div>
  <div>Terminal ${receipt.terminalCode} (#${receipt.terminalNumber})</div>
  <div>Operador: ${receipt.operatorName}</div>
  <div>Abertura: ${receipt.openedAt ? new Date(receipt.openedAt).toLocaleString('pt-BR') : '—'}</div>
  <div>Fechamento: ${receipt.closedAt ? new Date(receipt.closedAt).toLocaleString('pt-BR') : '—'}</div>
  <table>
    <tr><td>Valor inicial</td><td style="text-align:right">${formatMoney(receipt.openingAmount)}</td></tr>
    <tr><td>Suprimentos</td><td style="text-align:right">${formatMoney(receipt.supplies)}</td></tr>
    <tr><td>Sangrias</td><td style="text-align:right">${formatMoney(receipt.withdrawals)}</td></tr>
    <tr><td>Pagamentos</td><td style="text-align:right">${formatMoney(receipt.salesReceived)}</td></tr>
    <tr><td>Estornos</td><td style="text-align:right">${formatMoney(receipt.refunds)}</td></tr>
    <tr><td>Vendas / canceladas</td><td style="text-align:right">${receipt.salesCount} / ${receipt.cancelledSalesCount}</td></tr>
    <tr><td>Esperado (dinheiro)</td><td style="text-align:right">${formatMoney(receipt.expectedCash)}</td></tr>
    <tr><td>Contado</td><td style="text-align:right">${formatMoney(receipt.countedAmount)}</td></tr>
    <tr><td><strong>Diferença</strong></td><td style="text-align:right"><strong>${formatMoney(receipt.differenceAmount)}</strong></td></tr>
  </table>
  <h2 style="font-size:14px;margin-top:16px">Por forma</h2>
  <table>${methods}</table>
  ${receipt.closingNotes ? `<p><strong>Justificativa:</strong> ${escapeHtml(receipt.closingNotes)}</p>` : ''}
  <script>window.onload=()=>{window.print();}</script>
</body></html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer,width=480,height=720');
  if (!win) {
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
