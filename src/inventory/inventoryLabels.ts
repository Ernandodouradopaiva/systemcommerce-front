import type { MovementType } from '@/inventory/types';

const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  ENTRY: 'Entrada',
  EXIT: 'Saída',
  ADJUSTMENT_POSITIVE: 'Ajuste positivo',
  ADJUSTMENT_NEGATIVE: 'Ajuste negativo',
  SALE: 'Venda',
  SALE_CANCEL: 'Cancelamento de venda',
  FUTURE_RETURN: 'Devolução futura',
  CORRECTION: 'Correção',
  TRANSFER_OUT: 'Transferência (saída)',
  TRANSFER_IN: 'Transferência (entrada)',
  TRANSFER_IN_TRANSIT: 'Transferência em trânsito',
  PURCHASE: 'Compra',
  PURCHASE_CANCEL: 'Cancelamento de compra',
  CUSTOMER_RETURN: 'Devolução de cliente',
  SUPPLIER_RETURN: 'Devolução ao fornecedor',
  INVENTORY: 'Inventário',
  PRODUCTION: 'Produção',
  INTERNAL_CONSUMPTION: 'Consumo interno',
};

export function movementTypeLabel(type: MovementType | string): string {
  return MOVEMENT_TYPE_LABELS[type as MovementType] ?? type;
}

export const MOVEMENT_TYPE_OPTIONS: { value: MovementType; label: string }[] = (
  Object.entries(MOVEMENT_TYPE_LABELS) as [MovementType, string][]
).map(([value, label]) => ({ value, label }));

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(date);
}

/** Converte datetime-local (local) para Instant ISO enviado à API. */
export function localInputToIso(value: string): string | undefined {
  if (!value.trim()) {
    return undefined;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  return date.toISOString();
}
