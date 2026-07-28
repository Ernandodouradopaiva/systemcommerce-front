export type PaymentMethod =
  | 'CASH'
  | 'PIX'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'TRANSFER'
  | 'BANK_SLIP'
  | 'VOUCHER'
  | 'OTHER';

export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'REFUNDED';

export type Payment = {
  id: string;
  saleId: string;
  saleNumber: string;
  cashSessionId?: string | null;
  method: PaymentMethod;
  amount: number;
  informedAmount?: number;
  appliedAmount?: number;
  changeAmount: number;
  status: PaymentStatus;
  paidAt: string | null;
  externalReference: string | null;
  notes: string | null;
  installments: number;
  tenderedAmount: number | null;
  authorizationCode?: string | null;
  nsu?: string | null;
  cardBrand?: string | null;
  acquirer?: string | null;
  idempotencyKey?: string | null;
  responsibleUserId: string | null;
  responsibleUserName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentCreatePayload = {
  saleId: string;
  method: PaymentMethod;
  amount: number;
  paidAt?: string | null;
  externalReference?: string | null;
  notes?: string | null;
  installments?: number | null;
  tenderedAmount?: number | null;
  confirmImmediately?: boolean | null;
  authorizationCode?: string | null;
  nsu?: string | null;
  cardBrand?: string | null;
  acquirer?: string | null;
};

export type PaymentCancelPayload = { reason: string };

export type PaymentRefundPayload = { reason: string };

export type SalePaymentBalance = {
  saleId: string;
  saleNumber: string;
  saleStatus: string;
  saleTotal: number;
  confirmedPaid: number;
  balanceDue: number;
};

export type SaleChange = {
  saleId: string;
  saleNumber: string;
  saleStatus: string;
  saleTotal: number;
  confirmedPaid: number;
  balanceDue: number;
  tenderedAmount: number;
  changeAmount: number;
};

export type SaleFinancialSummary = {
  saleId: string;
  saleNumber: string;
  saleStatus: string;
  saleTotal: number;
  confirmedPaid: number;
  pendingAmount: number;
  cancelledAmount: number;
  refundedAmount: number;
  balanceDue: number;
  fullyPaid: boolean;
  payments: Payment[];
};

export type PaymentStatusHistory = {
  id: string;
  fromStatus: PaymentStatus | null;
  toStatus: PaymentStatus;
  reason: string | null;
  changedAt: string;
  changedById: string | null;
  changedByName: string | null;
};
