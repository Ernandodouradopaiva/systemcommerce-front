export type PurchaseQuotationStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'SENT'
  | 'RESPONSES_PENDING'
  | 'UNDER_COMPARISON'
  | 'PARTIALLY_SELECTED'
  | 'SELECTED'
  | 'CLOSED'
  | 'CANCELLED';

export const PURCHASE_QUOTATION_STATUS_LABELS: Record<PurchaseQuotationStatus, string> = {
  DRAFT: 'Rascunho',
  OPEN: 'Aberta',
  SENT: 'Enviada',
  RESPONSES_PENDING: 'Aguardando respostas',
  UNDER_COMPARISON: 'Em comparação',
  PARTIALLY_SELECTED: 'Selecionada parcialmente',
  SELECTED: 'Selecionada',
  CLOSED: 'Encerrada',
  CANCELLED: 'Cancelada',
};

export type SelectionCriteria = 'TOTAL_COST' | 'UNIT_PRICE' | 'LEAD_TIME' | 'MANUAL';

export const SELECTION_CRITERIA_LABELS: Record<SelectionCriteria, string> = {
  TOTAL_COST: 'Menor custo total',
  UNIT_PRICE: 'Menor preço unitário',
  LEAD_TIME: 'Menor prazo de entrega',
  MANUAL: 'Seleção manual',
};

export type QuotationInviteStatus = 'INVITED' | 'RESPONDED' | 'DECLINED' | 'SELECTED' | 'NOT_SELECTED';

export const QUOTATION_INVITE_STATUS_LABELS: Record<QuotationInviteStatus, string> = {
  INVITED: 'Convidado',
  RESPONDED: 'Respondeu',
  DECLINED: 'Recusou',
  SELECTED: 'Selecionado',
  NOT_SELECTED: 'Não selecionado',
};

export type PurchaseQuotationItem = {
  id: string;
  purchaseRequestItemId: string | null;
  productId: string | null;
  productName: string | null;
  lineNumber: number;
  description: string;
  quantity: number | string;
  unit: string | null;
  quantitySelected: number | string;
  pendingSelection: number | string;
};

export type PurchaseQuotationSupplier = {
  id: string;
  supplierId: string;
  supplierName: string;
  invitedAt: string;
  status: QuotationInviteStatus;
  notes: string | null;
  hasResponse: boolean;
};

export type PurchaseQuotation = {
  id: string;
  quotationNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  purchaseRequestId: string | null;
  purchaseRequestNumber: string | null;
  buyerUserId: string | null;
  buyerName: string | null;
  openedAt: string;
  responseDeadline: string | null;
  status: PurchaseQuotationStatus;
  selectionCriteria: SelectionCriteria;
  autoSelectLowestPrice: boolean;
  notes: string | null;
  closedAt: string | null;
  items: PurchaseQuotationItem[];
  suppliers: PurchaseQuotationSupplier[];
  canEdit: boolean;
  canSend: boolean;
  canRegisterResponse: boolean;
  canSelectItems: boolean;
  canGeneratePurchaseOrders: boolean;
  canClose: boolean;
  canCancel: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseQuotationItemPayload = {
  purchaseRequestItemId?: string | null;
  productId?: string | null;
  description: string;
  quantity: number;
  unit?: string | null;
};

export type PurchaseQuotationCreatePayload = {
  purchaseRequestId?: string | null;
  storeId: string;
  buyerUserId?: string | null;
  responseDeadline?: string | null;
  selectionCriteria?: SelectionCriteria | null;
  autoSelectLowestPrice?: boolean | null;
  notes?: string | null;
  supplierIds?: string[] | null;
  items: PurchaseQuotationItemPayload[];
};

export type PurchaseQuotationListParams = {
  page?: number;
  size?: number;
  status?: PurchaseQuotationStatus | '';
  storeId?: string;
  search?: string;
};

export type PurchaseQuotationStatusHistory = {
  id: string;
  fromStatus: PurchaseQuotationStatus | null;
  toStatus: PurchaseQuotationStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};

export type InviteSuppliersPayload = {
  supplierIds: string[];
};

export type SupplierQuotationResponseItemPayload = {
  quotationItemId: string;
  unitPrice: number;
  quantityAvailable?: number | null;
  freightAmount?: number | null;
  taxAmount?: number | null;
  discountAmount?: number | null;
  leadTimeDays?: number | null;
  brandOffered?: string | null;
  notes?: string | null;
};

export type SupplierQuotationResponsePayload = {
  paymentCondition?: string | null;
  freightAmount?: number | null;
  taxAmount?: number | null;
  discountAmount?: number | null;
  leadTimeDays?: number | null;
  validUntil?: string | null;
  notes?: string | null;
  items: SupplierQuotationResponseItemPayload[];
};

export type QuotationItemSelectionPayload = {
  quotationItemId: string;
  responseItemId: string;
  quantitySelected?: number | null;
};

export type SelectQuotationItemsPayload = {
  autoSelectLowestPrice?: boolean | null;
  selections?: QuotationItemSelectionPayload[] | null;
};

export type GeneratePurchaseOrdersPayload = {
  warehouseId: string;
  expectedDate?: string | null;
  notes?: string | null;
};

export type QuotationSupplierOffer = {
  supplierId: string;
  supplierName: string;
  responseItemId: string;
  unitPrice: number | string;
  quantityAvailable: number | string | null;
  freightAmount: number | string | null;
  taxAmount: number | string | null;
  discountAmount: number | string | null;
  leadTimeDays: number | null;
  totalCost: number | string;
  lowestPrice: boolean;
  selected: boolean;
  quantitySelected: number | string | null;
};

export type QuotationItemComparison = {
  quotationItemId: string;
  description: string;
  quantity: number | string;
  quantitySelected: number | string;
  offers: QuotationSupplierOffer[];
};

export type QuotationComparison = {
  quotationId: string;
  quotationNumber: string;
  items: QuotationItemComparison[];
};
