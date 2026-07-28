export type SupplierReturnStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'DISPATCHED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export const SUPPLIER_RETURN_STATUS_LABELS: Record<SupplierReturnStatus, string> = {
  DRAFT: 'Rascunho',
  PENDING_APPROVAL: 'Aguardando aprovação',
  APPROVED: 'Aprovada',
  DISPATCHED: 'Despachada',
  COMPLETED: 'Concluída',
  REJECTED: 'Rejeitada',
  CANCELLED: 'Cancelada',
};

export type SupplierReturnReason =
  | 'WRONG_PRODUCT'
  | 'EXCESS_QUANTITY'
  | 'DAMAGE'
  | 'DEFECT'
  | 'EXPIRY'
  | 'DIVERGENCE'
  | 'CANCELLATION'
  | 'OTHER';

export const SUPPLIER_RETURN_REASON_LABELS: Record<SupplierReturnReason, string> = {
  WRONG_PRODUCT: 'Produto errado',
  EXCESS_QUANTITY: 'Quantidade excedente',
  DAMAGE: 'Avaria',
  DEFECT: 'Defeito',
  EXPIRY: 'Vencimento',
  DIVERGENCE: 'Divergência',
  CANCELLATION: 'Cancelamento',
  OTHER: 'Outro',
};

export type SupplierReturnOriginType =
  | 'RECEIPT'
  | 'PURCHASE_ORDER'
  | 'BATCH'
  | 'INSPECTION'
  | 'EXISTING_STOCK';

export const SUPPLIER_RETURN_ORIGIN_TYPE_LABELS: Record<SupplierReturnOriginType, string> = {
  RECEIPT: 'Recebimento',
  PURCHASE_ORDER: 'Pedido de compra',
  BATCH: 'Lote',
  INSPECTION: 'Inspeção',
  EXISTING_STOCK: 'Estoque existente',
};

export type SupplierReturnItem = {
  id: string;
  productId: string;
  productName: string;
  purchaseOrderItemId: string | null;
  purchaseReceiptItemId: string | null;
  lineNumber: number;
  quantity: number | string;
  unitCost: number | string | null;
  batchCode: string | null;
  expiryDate: string | null;
  serialNumber: string | null;
  notes: string | null;
};

export type SupplierReturn = {
  id: string;
  returnNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  warehouseId: string;
  warehouseCode: string;
  supplierId: string;
  supplierName: string;
  purchaseOrderId: string | null;
  purchaseOrderNumber: string | null;
  purchaseReceiptId: string | null;
  purchaseReceiptNumber: string | null;
  reason: SupplierReturnReason;
  reasonNotes: string | null;
  status: SupplierReturnStatus;
  originType: SupplierReturnOriginType;
  dispatchedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  items: SupplierReturnItem[];
  canEdit: boolean;
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  canDispatch: boolean;
  canComplete: boolean;
  canCancel: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type SupplierReturnItemPayload = {
  productId: string;
  purchaseOrderItemId?: string | null;
  purchaseReceiptItemId?: string | null;
  quantity: number;
  unitCost?: number | null;
  batchCode?: string | null;
  expiryDate?: string | null;
  serialNumber?: string | null;
  notes?: string | null;
};

export type SupplierReturnCreatePayload = {
  storeId: string;
  warehouseId: string;
  supplierId: string;
  purchaseOrderId?: string | null;
  purchaseReceiptId?: string | null;
  reason: SupplierReturnReason;
  reasonNotes?: string | null;
  originType: SupplierReturnOriginType;
  notes?: string | null;
  items: SupplierReturnItemPayload[];
};

export type SupplierReturnUpdatePayload = {
  warehouseId: string;
  purchaseOrderId?: string | null;
  purchaseReceiptId?: string | null;
  reason: SupplierReturnReason;
  reasonNotes?: string | null;
  originType: SupplierReturnOriginType;
  notes?: string | null;
  items: SupplierReturnItemPayload[];
};

export type SupplierReturnListParams = {
  page?: number;
  size?: number;
  status?: SupplierReturnStatus | '';
  storeId?: string;
  supplierId?: string;
  search?: string;
};

export type SupplierReturnStatusHistory = {
  id: string;
  fromStatus: SupplierReturnStatus | null;
  toStatus: SupplierReturnStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};
