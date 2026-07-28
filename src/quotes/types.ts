export type QuoteStatus =
  | 'DRAFT'
  | 'UNDER_REVIEW'
  | 'UNDER_ANALYSIS'
  | 'SENT'
  | 'VIEWED'
  | 'NEGOTIATING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'PARTIALLY_CONVERTED'
  | 'CONVERTED';

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  DRAFT: 'Rascunho',
  UNDER_REVIEW: 'Em análise',
  UNDER_ANALYSIS: 'Em análise',
  SENT: 'Enviado',
  VIEWED: 'Visualizado pelo cliente',
  NEGOTIATING: 'Em negociação',
  APPROVED: 'Aprovado',
  REJECTED: 'Rejeitado',
  CANCELLED: 'Cancelado',
  EXPIRED: 'Expirado',
  PARTIALLY_CONVERTED: 'Parcialmente convertido',
  CONVERTED: 'Convertido',
};

export type QuoteItem = {
  id: string;
  productId: string;
  productName: string;
  lineNumber: number;
  description: string | null;
  quantity: number | string;
  unitPrice: number | string;
  discountAmount: number | string;
  lineSubtotal: number | string;
  lineTotal: number | string;
  quantityConverted: number | string | null;
  remainingToConvert: number | string | null;
  priceOrigin: string | null;
};

export type Quote = {
  id: string;
  quoteNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  customerId: string | null;
  customerName: string | null;
  sellerId: string | null;
  sellerName: string | null;
  sellerProfileId: string | null;
  sellerProfileCode: string | null;
  priceTableId: string | null;
  priceTableCode: string | null;
  channel: string | null;
  paymentCondition: string | null;
  carrierName: string | null;
  expectedDeliveryDate: string | null;
  validityDays: number | null;
  status: QuoteStatus;
  validUntil: string | null;
  notes: string | null;
  reserveStock: boolean;
  subtotalAmount: number | string;
  discountAmount: number | string;
  freightAmount: number | string;
  surchargeAmount: number | string;
  totalAmount: number | string;
  revisionNumber: number | null;
  convertedSalesOrderId: string | null;
  items: QuoteItem[];
  canEdit: boolean;
  canCancel: boolean;
  canConvert: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type QuoteItemPayload = {
  productId: string;
  quantity: number;
  unitPrice?: number | null;
  discountAmount?: number | null;
  description?: string | null;
};

export type QuoteCreatePayload = {
  storeId: string;
  customerId?: string | null;
  sellerId?: string | null;
  sellerProfileId?: string | null;
  priceTableId?: string | null;
  channel?: string | null;
  paymentCondition?: string | null;
  carrierName?: string | null;
  expectedDeliveryDate?: string | null;
  validityDays?: number | null;
  validUntil?: string | null;
  notes?: string | null;
  reserveStock?: boolean;
  discountAmount?: number | null;
  freightAmount?: number | null;
  surchargeAmount?: number | null;
  items: QuoteItemPayload[];
};

export type QuoteUpdatePayload = {
  customerId?: string | null;
  sellerId?: string | null;
  sellerProfileId?: string | null;
  priceTableId?: string | null;
  channel?: string | null;
  paymentCondition?: string | null;
  carrierName?: string | null;
  expectedDeliveryDate?: string | null;
  validityDays?: number | null;
  validUntil?: string | null;
  notes?: string | null;
  reserveStock?: boolean;
  discountAmount?: number | null;
  freightAmount?: number | null;
  surchargeAmount?: number | null;
  items: QuoteItemPayload[];
  changeNotes?: string | null;
};

export type QuoteListParams = {
  page?: number;
  size?: number;
  status?: QuoteStatus | '';
  storeId?: string;
  customerId?: string;
  search?: string;
};

export type QuoteRevision = {
  id: string;
  quoteId: string;
  revisionNumber: number;
  snapshotJson: string;
  changeNotes: string | null;
  createdAt: string;
  createdByUserId: string | null;
};

export type QuoteAcceptance = {
  id: string;
  quoteId: string;
  acceptedAt: string;
  acceptedByName: string | null;
  acceptedByEmail: string | null;
  acceptanceToken: string | null;
  channel: string | null;
  notes: string | null;
};

export type QuoteAcceptancePayload = {
  acceptedByName?: string | null;
  acceptedByEmail?: string | null;
  acceptanceToken?: string | null;
  channel?: string | null;
  notes?: string | null;
};

export type QuoteConversionDashboard = {
  totalQuotes: number;
  convertedCount: number;
  partiallyConvertedCount: number;
  conversionRatePercent: number | string;
  countByStatus: Record<string, number>;
};

export type QuoteConversionItemPayload = {
  quoteItemId: string;
  quantity: number;
};

export type QuoteConversionPayload = {
  items?: QuoteConversionItemPayload[];
  forceExpired?: boolean;
};

export type QuotePdfData = {
  quote: Quote;
  organizationLegalName: string | null;
  organizationDocument: string | null;
  storeName: string | null;
  storeDocument: string | null;
};

export type QuoteStatusHistory = {
  id: string;
  fromStatus: QuoteStatus | null;
  toStatus: QuoteStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};
