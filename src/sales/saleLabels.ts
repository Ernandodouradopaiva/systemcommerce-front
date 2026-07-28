import type { SaleChannel, SaleStatus } from '@/sales/types';

const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  DRAFT: 'Rascunho',
  CONFIRMED: 'Confirmada',
  PAID: 'Paga',
  PARTIALLY_PAID: 'Parcialmente paga',
  CANCELLED: 'Cancelada',
  SUSPENDED: 'Suspensa',
};

export function saleStatusLabel(status: SaleStatus | string): string {
  return SALE_STATUS_LABELS[status as SaleStatus] ?? status;
}

export const SALE_STATUS_OPTIONS: { value: SaleStatus; label: string }[] = (
  Object.entries(SALE_STATUS_LABELS) as [SaleStatus, string][]
).map(([value, label]) => ({ value, label }));

export function saleChannelLabel(channel: SaleChannel | string | null | undefined): string {
  if (channel === 'POS') return 'PDV';
  if (channel === 'ADMIN') return 'ERP';
  return channel ?? '—';
}

export const SALE_CHANNEL_OPTIONS: { value: SaleChannel; label: string }[] = [
  { value: 'ADMIN', label: 'ERP' },
  { value: 'POS', label: 'PDV' },
];

export function saleStatusColor(
  status: SaleStatus,
): 'default' | 'info' | 'success' | 'warning' | 'error' {
  switch (status) {
    case 'DRAFT':
      return 'default';
    case 'CONFIRMED':
      return 'info';
    case 'PARTIALLY_PAID':
      return 'warning';
    case 'PAID':
      return 'success';
    case 'CANCELLED':
      return 'error';
    default:
      return 'default';
  }
}
