import type { PaymentMethod, PaymentStatus } from '@/payments/types';

const METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Dinheiro',
  PIX: 'PIX',
  DEBIT_CARD: 'Cartão de débito',
  CREDIT_CARD: 'Cartão de crédito',
  TRANSFER: 'Transferência',
  BANK_SLIP: 'Boleto',
  VOUCHER: 'Vale',
  OTHER: 'Outros',
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado',
};

export function paymentMethodLabel(method: PaymentMethod | string): string {
  return METHOD_LABELS[method as PaymentMethod] ?? method;
}

export function paymentStatusLabel(status: PaymentStatus | string): string {
  return STATUS_LABELS[status as PaymentStatus] ?? status;
}

export const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = (
  Object.entries(METHOD_LABELS) as [PaymentMethod, string][]
).map(([value, label]) => ({ value, label }));
