import type { CashMovement, CashPhysicalBalance } from '@/pos/types';
import { CASH_MOVEMENT_TYPE_LABEL } from '@/pos/posLabels';
import { formatMoney } from '@/utils/format';

/** Comprovante a partir da resposta oficial da API (sem recalcular). */
export function printCashMovementReceipt(
  movement: CashMovement,
  balanceAfter?: CashPhysicalBalance | null,
): void {
  const typeLabel = CASH_MOVEMENT_TYPE_LABEL[movement.type] ?? movement.type;
  const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"/>
<title>${escapeHtml(typeLabel)}</title>
<style>
  body{font-family:system-ui,sans-serif;padding:20px;max-width:360px;margin:0 auto;color:#142}
  h1{font-size:16px;margin:0 0 8px}
  table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}
  td{padding:4px 0;border-bottom:1px solid #ddd}
  .muted{color:#555;font-size:12px}
</style></head><body>
  <h1>Comprovante — ${escapeHtml(typeLabel)}</h1>
  <div class="muted">${new Date(movement.occurredAt).toLocaleString('pt-BR')}</div>
  <table>
    <tr><td>Valor</td><td style="text-align:right"><strong>${formatMoney(movement.amount)}</strong></td></tr>
    <tr><td>Motivo</td><td style="text-align:right">${escapeHtml(movement.reasonDescription || movement.reasonCode || movement.reason || '—')}</td></tr>
    <tr><td>Operador</td><td style="text-align:right">${escapeHtml(movement.executedByName || '—')}</td></tr>
    <tr><td>Autorizador</td><td style="text-align:right">${escapeHtml(movement.authorizedByName || '—')}</td></tr>
    <tr><td>Observação</td><td style="text-align:right">${escapeHtml(movement.notes || movement.description || '—')}</td></tr>
    ${
      balanceAfter
        ? `<tr><td>Saldo físico esperado (API)</td><td style="text-align:right">${formatMoney(balanceAfter.expectedPhysicalCash)}</td></tr>`
        : ''
    }
  </table>
  <p class="muted">ID ${escapeHtml(movement.id)}</p>
  <script>window.onload=()=>{window.print();}</script>
</body></html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer,width=420,height=640');
  if (!win) return;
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
