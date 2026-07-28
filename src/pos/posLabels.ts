export const CASH_SESSION_STATUS_LABEL: Record<string, string> = {
  OPEN: 'Aberto',
  CLOSING: 'Em fechamento',
  CLOSED: 'Fechado',
  CANCELLED: 'Cancelado',
};

export const POS_SALE_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Em andamento',
  SUSPENDED: 'Suspensa',
  CONFIRMED: 'Confirmada',
  PAID: 'Paga',
  PARTIALLY_PAID: 'Parcialmente paga',
  CANCELLED: 'Cancelada',
};

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  CASH: 'Dinheiro',
  PIX: 'PIX',
  DEBIT_CARD: 'Cartão de débito',
  CREDIT_CARD: 'Cartão de crédito',
  TRANSFER: 'Transferência',
  BANK_SLIP: 'Boleto',
  VOUCHER: 'Voucher',
  OTHER: 'Outras',
};

export const CASH_MOVEMENT_TYPE_LABEL: Record<string, string> = {
  OPENING: 'Abertura',
  SUPPLY: 'Suprimento',
  WITHDRAWAL: 'Sangria',
  CASH_SALE: 'Venda em dinheiro',
  CASH_REFUND: 'Estorno em dinheiro',
  ADJUSTMENT: 'Ajuste',
  CLOSING: 'Fechamento',
};

/** Formas usadas na conferência de fechamento (ordem de exibição). */
export const CASH_CLOSE_METHODS = [
  'CASH',
  'PIX',
  'DEBIT_CARD',
  'CREDIT_CARD',
  'TRANSFER',
  'OTHER',
] as const;
