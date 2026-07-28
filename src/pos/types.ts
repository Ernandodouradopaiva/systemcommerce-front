/** Tipos alinhados aos DTOs oficiais da API — totais e flags nunca recalculados no client. */

export type PosSaleStatus =
  | 'DRAFT'
  | 'SUSPENDED'
  | 'CONFIRMED'
  | 'PAID'
  | 'PARTIALLY_PAID'
  | 'CANCELLED';

export type CashSessionStatus = 'OPEN' | 'CLOSING' | 'CLOSED' | 'CANCELLED';

export type PosSaleItem = {
  id: string;
  productId: string;
  productSku: string;
  productBarcode: string | null;
  productName: string;
  description: string | null;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  lineSubtotal: number;
  lineTotal: number;
  availableStock?: number | null;
  priceSource?: string | null;
};

export type PosSale = {
  id: string;
  saleNumber: string;
  customerId: string | null;
  customerName: string | null;
  sellerId: string;
  sellerName: string;
  sellerProfileId?: string | null;
  sellerCode?: string | null;
  sellerProfileName?: string | null;
  saleDate: string;
  status: PosSaleStatus;
  channel: 'POS' | 'ADMIN' | string;
  storeId: string | null;
  storeCode: string | null;
  terminalId: string | null;
  terminalCode: string | null;
  cashSessionId: string | null;
  warehouseId: string | null;
  warehouseCode: string | null;
  subtotal: number;
  discountAmount: number;
  surchargeAmount: number;
  freightAmount: number;
  totalAmount: number;
  notes: string | null;
  items: PosSaleItem[];
  canEdit: boolean;
  canConfirm: boolean;
  canCancel: boolean;
  canReceivePayment: boolean;
  canSuspend: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type CashSession = {
  id: string;
  storeId: string;
  storeCode: string;
  storeName: string;
  terminalId: string;
  terminalCode: string;
  terminalNumber: number;
  operatorId: string;
  operatorName: string;
  openedAt: string;
  closedAt: string | null;
  openingAmount: number;
  status: CashSessionStatus;
  expectedAmount: number | null;
  countedAmount: number | null;
  differenceAmount: number | null;
  openingNotes: string | null;
  closingNotes: string | null;
  canStartClosing: boolean;
  canClose: boolean;
  canCancel: boolean;
  canRegisterMovement: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type PosTerminal = {
  id: string;
  storeId: string;
  storeCode: string;
  storeName: string;
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  code: string;
  name: string;
  terminalNumber: number;
  status: string;
  printerName?: string | null;
  printModel?: 'NONE' | 'THERMAL_58' | 'THERMAL_80' | 'A4' | string | null;
  eligibleToOpenCashSession: boolean;
  active: boolean;
};

export type CashMovementReason = {
  id: string;
  code: string;
  description: string;
  appliesTo: 'SUPPLY' | 'WITHDRAWAL' | 'BOTH' | string;
  active: boolean;
};

export type CashMovementType =
  | 'OPENING'
  | 'SUPPLY'
  | 'WITHDRAWAL'
  | 'CASH_SALE'
  | 'CASH_REFUND'
  | 'ADJUSTMENT'
  | 'CLOSING'
  | string;

export type CashMovement = {
  id: string;
  cashSessionId: string;
  type: CashMovementType;
  amount: number;
  occurredAt: string;
  description: string | null;
  reason: string | null;
  reasonId: string | null;
  reasonCode: string | null;
  reasonDescription: string | null;
  notes: string | null;
  executedById: string | null;
  executedByName: string | null;
  authorizedById: string | null;
  authorizedByName: string | null;
  saleId: string | null;
  originType: string | null;
  originId: string | null;
  reversesMovementId: string | null;
  cashEffect: string | null;
  affectsPhysicalCash: boolean | null;
  createdAt: string;
};

export type CashPhysicalBalance = {
  sessionId: string;
  expectedPhysicalCash: number;
  opening: number;
  supplies: number;
  withdrawals: number;
  cashSales: number;
  cashRefunds: number;
  adjustmentsNet: number;
};

export type CashMovementTypeSummary = {
  sessionId: string;
  byType: { type: CashMovementType; amount: number }[];
  expectedPhysicalCash: number;
};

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
  saleStatus?: string;
  saleTotal: number;
  confirmedPaid?: number;
  balanceDue?: number;
  tenderedAmount: number;
  changeAmount: number;
};

export type PosPaymentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'REFUNDED';

export type PosPaymentMethodCode =
  | 'CASH'
  | 'PIX'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'TRANSFER'
  | 'BANK_SLIP'
  | 'VOUCHER'
  | 'OTHER';

export type PosPayment = {
  id: string;
  saleId: string;
  saleNumber?: string | null;
  cashSessionId?: string | null;
  method: PosPaymentMethodCode | string;
  amount: number;
  informedAmount?: number | null;
  appliedAmount?: number | null;
  changeAmount?: number | null;
  status: PosPaymentStatus | string;
  paidAt?: string | null;
  externalReference?: string | null;
  notes?: string | null;
  installments?: number | null;
  tenderedAmount?: number | null;
  authorizationCode?: string | null;
  nsu?: string | null;
  cardBrand?: string | null;
  acquirer?: string | null;
  idempotencyKey?: string | null;
  responsibleUserId?: string | null;
  responsibleUserName?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type PosReceiptItem = {
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

/** Alias do DTO oficial de comprovante (`PosReceipt`). */
export type { PosReceipt as PosReceiptPrintData } from '@/pos/posReceiptsApi';

export type PosFinalizeResult = {
  sale: PosSale;
  payments?: PosPayment[];
  total: number;
  balanceDue: number;
  changeTotal: number;
  status: string;
  receiptNumber?: string | null;
  printData?: import('@/pos/posReceiptsApi').PosReceipt | null;
  message?: string | null;
};

export type PosFinalizeStatus = {
  saleId?: string;
  saleNumber?: string;
  status?: string;
  total?: number;
  confirmedPaid?: number;
  pendingAmount?: number;
  balanceDue: number;
  pendingCount?: number;
  confirmedCount?: number;
  readyToFinalize: boolean;
  finalized: boolean;
  message?: string | null;
  saleTotal?: number;
};

export type PosDialogKind =
  | 'none'
  | 'product'
  | 'customer'
  | 'quantity'
  | 'discount'
  | 'surcharge'
  | 'cancelPaid'
  | 'suspend'
  | 'resume'
  | 'receive'
  | 'supply'
  | 'withdrawal'
  | 'movements'
  | 'discard'
  | 'shortcuts'
  | 'seller';

export type PaymentMethodCode =
  | 'CASH'
  | 'PIX'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'TRANSFER'
  | 'BANK_SLIP'
  | 'VOUCHER'
  | 'OTHER';

export type PaymentMethodTotal = {
  method: PaymentMethodCode;
  amount: number;
};

export type CashReconciliation = {
  sessionId: string;
  status: CashSessionStatus;
  openingAmount: number;
  supplies: number;
  withdrawals: number;
  salesReceived: number;
  cancellations: number;
  refunds: number;
  byPaymentMethod: PaymentMethodTotal[];
  expectedCash: number;
  expectedGeneral: number;
};

export type CashSessionSummary = {
  sessionId: string;
  openingAmount: number;
  supplies: number;
  withdrawals: number;
  salesReceived: number;
  cancellations: number;
  refunds: number;
  expectedCash: number;
  expectedGeneral: number;
  countedAmount: number | null;
  differenceAmount: number | null;
  byPaymentMethod: PaymentMethodTotal[];
};

export type CashConferenceRequest = {
  countedAmount: number;
  countedByMethod?: { method: PaymentMethodCode; amount: number }[] | null;
};

export type MethodConferenceLine = {
  method: PaymentMethodCode;
  expectedAmount: number;
  countedAmount: number;
  differenceAmount: number;
};

export type CashConference = {
  sessionId: string;
  status: CashSessionStatus;
  openingAmount: number;
  supplies: number;
  withdrawals: number;
  salesReceived: number;
  cancellations: number;
  refunds: number;
  salesCount: number;
  cancelledSalesCount: number;
  expectedCash: number;
  expectedGeneral: number;
  countedAmount: number;
  differenceAmount: number;
  requiresJustification: boolean;
  byPaymentMethod: MethodConferenceLine[];
};

export type CashClosingReceipt = {
  sessionId: string;
  storeCode: string;
  storeName: string;
  terminalCode: string;
  terminalNumber: number;
  operatorName: string;
  openedAt: string;
  closedAt: string | null;
  status: CashSessionStatus;
  openingAmount: number;
  supplies: number;
  withdrawals: number;
  salesReceived: number;
  cancellations: number;
  refunds: number;
  salesCount: number;
  cancelledSalesCount: number;
  expectedCash: number;
  expectedGeneral: number;
  countedAmount: number | null;
  differenceAmount: number | null;
  closingNotes: string | null;
  byPaymentMethod: { method: PaymentMethodCode; expectedAmount: number; amount: number }[];
  receiptTitle: string;
};
