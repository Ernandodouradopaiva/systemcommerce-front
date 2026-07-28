export type PurchaseRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_ANALYSIS'
  | 'APPROVED'
  | 'PARTIALLY_APPROVED'
  | 'REJECTED'
  | 'IN_QUOTATION'
  | 'CONVERTED'
  | 'CANCELLED';

export const PURCHASE_REQUEST_STATUS_LABELS: Record<PurchaseRequestStatus, string> = {
  DRAFT: 'Rascunho',
  SUBMITTED: 'Enviada',
  UNDER_ANALYSIS: 'Em análise',
  APPROVED: 'Aprovada',
  PARTIALLY_APPROVED: 'Aprovada parcialmente',
  REJECTED: 'Rejeitada',
  IN_QUOTATION: 'Em cotação',
  CONVERTED: 'Convertida',
  CANCELLED: 'Cancelada',
};

export type PurchaseRequestPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export const PURCHASE_REQUEST_PRIORITY_LABELS: Record<PurchaseRequestPriority, string> = {
  LOW: 'Baixa',
  NORMAL: 'Normal',
  HIGH: 'Alta',
  URGENT: 'Urgente',
};

export type PurchaseRequestItem = {
  id: string;
  productId: string | null;
  productName: string | null;
  lineNumber: number;
  description: string;
  quantityRequested: number | string;
  quantityApproved: number | string;
  quantityConverted: number | string;
  pendingQuantity: number | string;
  unit: string | null;
  currentStockInfo: number | string | null;
  minimumStock: number | string | null;
  justification: string | null;
  suggestedSupplierId: string | null;
  suggestedSupplierName: string | null;
};

export type PurchaseRequest = {
  id: string;
  requestNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  warehouseId: string | null;
  warehouseCode: string | null;
  requestingSector: string | null;
  requesterUserId: string | null;
  requesterName: string | null;
  buyerUserId: string | null;
  buyerName: string | null;
  priority: PurchaseRequestPriority;
  requestedAt: string;
  desiredDate: string | null;
  justification: string | null;
  notes: string | null;
  status: PurchaseRequestStatus;
  requiresApproval: boolean;
  rejectionReason: string | null;
  cancellationReason: string | null;
  items: PurchaseRequestItem[];
  canEdit: boolean;
  canSubmit: boolean;
  canAnalyze: boolean;
  canApprove: boolean;
  canReject: boolean;
  canCancel: boolean;
  canConvert: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseRequestItemPayload = {
  productId?: string | null;
  description: string;
  quantityRequested: number;
  unit?: string | null;
  currentStockInfo?: number | null;
  minimumStock?: number | null;
  justification?: string | null;
  suggestedSupplierId?: string | null;
};

export type PurchaseRequestCreatePayload = {
  storeId: string;
  warehouseId?: string | null;
  requestingSector?: string | null;
  requesterUserId?: string | null;
  buyerUserId?: string | null;
  priority?: PurchaseRequestPriority | null;
  desiredDate?: string | null;
  justification?: string | null;
  notes?: string | null;
  items: PurchaseRequestItemPayload[];
};

export type PurchaseRequestUpdatePayload = {
  warehouseId?: string | null;
  requestingSector?: string | null;
  requesterUserId?: string | null;
  buyerUserId?: string | null;
  priority?: PurchaseRequestPriority | null;
  desiredDate?: string | null;
  justification?: string | null;
  notes?: string | null;
  items: PurchaseRequestItemPayload[];
};

export type PurchaseRequestListParams = {
  page?: number;
  size?: number;
  status?: PurchaseRequestStatus | '';
  storeId?: string;
  search?: string;
};

export type PurchaseRequestStatusHistory = {
  id: string;
  fromStatus: PurchaseRequestStatus | null;
  toStatus: PurchaseRequestStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};

export type PurchaseRequestItemApprovalPayload = {
  itemId: string;
  quantityApproved: number;
};

export type PurchaseRequestPartialApprovalPayload = {
  items: PurchaseRequestItemApprovalPayload[];
  notes?: string | null;
};

export type PurchaseRequestItemSelectionPayload = {
  itemId: string;
  quantity?: number | null;
};

export type PurchaseRequestConvertPayload = {
  items?: PurchaseRequestItemSelectionPayload[] | null;
  supplierIds?: string[] | null;
  responseDeadline?: string | null;
  notes?: string | null;
};
