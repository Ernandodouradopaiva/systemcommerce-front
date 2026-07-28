export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SENT'
  | 'SENT_TO_SUPPLIER'
  | 'CONFIRMED_BY_SUPPLIER'
  | 'PARTIAL'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED'
  | 'CLOSED'
  | 'REJECTED'
  | 'CANCELLED';

export const PURCHASE_ORDER_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  DRAFT: 'Rascunho',
  PENDING_APPROVAL: 'Aguardando aprovação',
  APPROVED: 'Aprovado',
  SENT: 'Enviado',
  SENT_TO_SUPPLIER: 'Enviado ao fornecedor',
  CONFIRMED_BY_SUPPLIER: 'Confirmado pelo fornecedor',
  PARTIAL: 'Recebimento parcial',
  PARTIALLY_RECEIVED: 'Recebido parcialmente',
  RECEIVED: 'Recebido',
  CLOSED: 'Encerrado',
  REJECTED: 'Rejeitado',
  CANCELLED: 'Cancelado',
};

export type PurchaseOrderItem = {
  id: string;
  productId: string;
  productName: string;
  lineNumber: number;
  description: string | null;
  quantityOrdered: number | string;
  quantityReceived: number | string;
  quantityCancelled: number | string;
  unitCost: number | string;
  discountAmount: number | string;
  taxAmount: number | string;
  lineTotal: number | string;
  expectedDate: string | null;
};

export type PurchaseOrder = {
  id: string;
  orderNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  destinationStoreId: string | null;
  destinationStoreCode: string | null;
  warehouseId: string;
  warehouseCode: string;
  supplierId: string;
  supplierName: string;
  buyerUserId: string | null;
  buyerName: string | null;
  purchaseQuotationId: string | null;
  purchaseQuotationNumber: string | null;
  status: PurchaseOrderStatus;
  expectedDate: string | null;
  issuedAt: string | null;
  notes: string | null;
  paymentCondition: string | null;
  carrierName: string | null;
  freightModality: string | null;
  subtotalAmount: number | string;
  discountAmount: number | string;
  freightAmount: number | string;
  taxAmount: number | string;
  insuranceAmount: number | string;
  expenseAmount: number | string;
  totalAmount: number | string;
  revisionNumber: number;
  approvalRequired: boolean;
  approvalThresholdAmount: number | string | null;
  allowOverReceipt: boolean;
  items: PurchaseOrderItem[];
  canEdit: boolean;
  canRevise: boolean;
  canCancel: boolean;
  canSend: boolean;
  canApprove: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseOrderItemPayload = {
  productId: string;
  quantityOrdered: number;
  unitCost: number;
  discountAmount?: number | null;
  taxAmount?: number | null;
  description?: string | null;
  expectedDate?: string | null;
};

export type PurchaseOrderCreatePayload = {
  storeId: string;
  destinationStoreId?: string | null;
  warehouseId: string;
  supplierId: string;
  buyerUserId?: string | null;
  purchaseQuotationId?: string | null;
  expectedDate?: string | null;
  notes?: string | null;
  paymentCondition?: string | null;
  carrierName?: string | null;
  freightModality?: string | null;
  discountAmount?: number | null;
  freightAmount?: number | null;
  taxAmount?: number | null;
  insuranceAmount?: number | null;
  expenseAmount?: number | null;
  approvalThresholdAmount?: number | null;
  allowOverReceipt?: boolean | null;
  items: PurchaseOrderItemPayload[];
};

export type PurchaseOrderUpdatePayload = {
  destinationStoreId?: string | null;
  warehouseId: string;
  supplierId: string;
  buyerUserId?: string | null;
  expectedDate?: string | null;
  notes?: string | null;
  paymentCondition?: string | null;
  carrierName?: string | null;
  freightModality?: string | null;
  discountAmount?: number | null;
  freightAmount?: number | null;
  taxAmount?: number | null;
  insuranceAmount?: number | null;
  expenseAmount?: number | null;
  allowOverReceipt?: boolean | null;
  items: PurchaseOrderItemPayload[];
};

export type PurchaseOrderListParams = {
  page?: number;
  size?: number;
  status?: PurchaseOrderStatus | '';
  storeId?: string;
  supplierId?: string;
  search?: string;
};

export type PurchaseOrderStatusHistory = {
  id: string;
  fromStatus: PurchaseOrderStatus | null;
  toStatus: PurchaseOrderStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};
