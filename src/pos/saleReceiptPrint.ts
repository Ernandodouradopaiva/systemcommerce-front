import type { PosReceipt } from '@/pos/posReceiptsApi';
import { resolveLayout } from '@/pos/posReceiptsApi';
import { openReceiptPreview, printReceiptBrowser } from '@/pos/receiptPrint';

/** Compat: redireciona para o layout unificado (sem recalcular). */
export function printSaleReceipt(printData: PosReceipt): void {
  const layout = resolveLayout(printData.suggestedLayout);
  printReceiptBrowser(printData, layout);
}

export function previewSaleReceipt(printData: PosReceipt): void {
  openReceiptPreview(printData, resolveLayout(printData.suggestedLayout));
}
