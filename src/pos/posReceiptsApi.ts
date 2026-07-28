import type { PaymentMethodCode } from '@/pos/types';
import type { ApiResponse, PageResponse } from '@/types/api';
import { http } from '@/services/http';

export type ReceiptPrintType =
  | 'OPENING'
  | 'SALE'
  | 'PAYMENT'
  | 'CASH_WITHDRAWAL'
  | 'CASH_SUPPLY'
  | 'CANCELLATION'
  | 'SESSION_CLOSE'
  | 'REPRINT';

export type ReceiptPrintLayout = 'THERMAL_58' | 'THERMAL_80' | 'A4';

export type PrintModel = 'NONE' | 'THERMAL_58' | 'THERMAL_80' | 'A4';

export type PosReceipt = {
  type: ReceiptPrintType;
  title: string;
  nonFiscal: boolean;
  documentDisclaimer: string;
  footerMessage: string;
  authenticationId?: string | null;
  sequenceNo?: number | null;
  issuedAt: string;
  suggestedLayout: PrintModel;
  printerName?: string | null;
  reprint: boolean;
  reprintReason?: string | null;
  copies?: number | null;
  printLogId?: string | null;
  store?: {
    id: string;
    code: string;
    name: string;
    tradeName?: string | null;
    document?: string | null;
    stateRegistration?: string | null;
    phone?: string | null;
    email?: string | null;
    addressLine?: string | null;
    zipCode?: string | null;
    city?: string | null;
    state?: string | null;
  } | null;
  terminal?: {
    id: string;
    code: string;
    number: number;
    name: string;
    printModel: PrintModel;
    printerName?: string | null;
  } | null;
  operator?: { id: string; name: string; username?: string | null } | null;
  customer?: { id: string; name: string; document?: string | null } | null;
  sale?: {
    id: string;
    saleNumber: string;
    receiptNumber: string;
    status: string;
    saleDate: string;
    cashSessionId?: string | null;
  } | null;
  items: {
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    lineTotal: number;
  }[];
  totals?: {
    subtotal: number;
    discountTotal: number;
    surchargeTotal: number;
    total: number;
    confirmedPaid: number;
    balanceDue: number;
    changeTotal: number;
  } | null;
  payments: {
    id: string;
    method: PaymentMethodCode | string;
    status: string;
    amount: number;
    appliedAmount?: number | null;
    changeAmount?: number | null;
    authorizationCode?: string | null;
    nsu?: string | null;
    cardBrand?: string | null;
    paidAt?: string | null;
  }[];
  cashMovement?: {
    id?: string | null;
    movementType: string;
    amount: number;
    occurredAt: string;
    reason?: string | null;
    notes?: string | null;
    executedByName?: string | null;
    authorizedByName?: string | null;
    expectedPhysicalCashAfter?: number | null;
  } | null;
  sessionClose?: {
    sessionId: string;
    status: string;
    openedAt: string;
    closedAt?: string | null;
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
    countedAmount?: number | null;
    differenceAmount?: number | null;
    closingNotes?: string | null;
    byPaymentMethod: { method: PaymentMethodCode | string; amount: number }[];
  } | null;
  cancellation?: {
    id: string;
    saleId: string;
    saleNumber: string;
    status?: string | null;
    reason?: string | null;
    requestedAt?: string | null;
    executedAt?: string | null;
    requestedByName?: string | null;
    authorizedByName?: string | null;
    executedByName?: string | null;
    refunds: { id: string; status?: string | null; amount: number; method?: string | null }[];
  } | null;
  paymentDetail?: {
    paymentId: string;
    method: string;
    status: string;
    amount: number;
    appliedAmount?: number | null;
    changeAmount?: number | null;
    authorizationCode?: string | null;
    nsu?: string | null;
    paidAt?: string | null;
  } | null;
};

export type ReceiptPrintLog = {
  id: string;
  printType: ReceiptPrintType;
  sequenceNo: number;
  saleId?: string | null;
  paymentId?: string | null;
  cashSessionId?: string | null;
  cashMovementId?: string | null;
  saleCancellationId?: string | null;
  requestedById?: string | null;
  requestedByName?: string | null;
  reason?: string | null;
  copies: number;
  layout: ReceiptPrintLayout;
  isReprint: boolean;
  originalLogId?: string | null;
  authenticationId: string;
  terminalId?: string | null;
  notes?: string | null;
  createdAt: string;
};

export type ReceiptPrintPayload = {
  type: ReceiptPrintType;
  saleId?: string | null;
  paymentId?: string | null;
  cashSessionId?: string | null;
  cashMovementId?: string | null;
  saleCancellationId?: string | null;
  layout: ReceiptPrintLayout;
  copies: number;
  notes?: string | null;
};

export type ReceiptReprintPayload = ReceiptPrintPayload & {
  originalLogId?: string | null;
  reason: string;
};

export const posReceiptsApi = {
  get(params: {
    type: ReceiptPrintType;
    saleId?: string;
    paymentId?: string;
    cashSessionId?: string;
    cashMovementId?: string;
    saleCancellationId?: string;
  }) {
    return http.get<ApiResponse<PosReceipt>>('/api/v1/pos/receipts', { params });
  },

  print(payload: ReceiptPrintPayload) {
    return http.post<ApiResponse<PosReceipt>>('/api/v1/pos/receipts/print', payload);
  },

  reprint(payload: ReceiptReprintPayload) {
    return http.post<ApiResponse<PosReceipt>>('/api/v1/pos/receipts/reprint', payload);
  },

  history(params?: {
    saleId?: string;
    cashSessionId?: string;
    printType?: ReceiptPrintType;
    isReprint?: boolean;
    page?: number;
    size?: number;
  }) {
    return http.get<PageResponse<ReceiptPrintLog>>('/api/v1/pos/receipts/history', { params });
  },
};

export function resolveLayout(printModel?: PrintModel | null): ReceiptPrintLayout {
  if (printModel === 'THERMAL_58') return 'THERMAL_58';
  if (printModel === 'A4') return 'A4';
  return 'THERMAL_80';
}
