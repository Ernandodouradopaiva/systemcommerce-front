export type PurchaseReceiptStatus =
  | 'DRAFT'
  | 'UNDER_INSPECTION'
  | 'PARTIALLY_ACCEPTED'
  | 'ACCEPTED'
  | 'POSTED_TO_INVENTORY'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED';

export const PURCHASE_RECEIPT_STATUS_LABELS: Record<PurchaseReceiptStatus, string> = {
  DRAFT: 'Rascunho',
  UNDER_INSPECTION: 'Em inspeção',
  PARTIALLY_ACCEPTED: 'Aceito parcialmente',
  ACCEPTED: 'Aceito',
  POSTED_TO_INVENTORY: 'Postado no estoque',
  CONFIRMED: 'Confirmado',
  REJECTED: 'Rejeitado',
  CANCELLED: 'Cancelado',
};

export type PurchaseReceiptItem = {
  id: string;
  purchaseOrderItemId: string;
  productId: string;
  productName: string;
  quantityOrdered: number | string;
  quantityPreviouslyReceived: number | string;
  quantityReceived: number | string;
  quantityRejected: number | string;
  quantityAccepted: number | string | null;
  quantityDivergent: number | string;
  unitCost: number | string | null;
  batchCode: string | null;
  expiryDate: string | null;
  serialNumber: string | null;
  destinationLocation: string | null;
};

export type PurchaseReceipt = {
  id: string;
  receiptNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  warehouseId: string;
  warehouseCode: string;
  purchaseOrderId: string;
  purchaseOrderNumber: string;
  supplierId: string;
  supplierName: string;
  receiptDate: string;
  invoiceNumber: string | null;
  invoiceSeries: string | null;
  accessKey: string | null;
  invoiceIssuedAt: string | null;
  carrierName: string | null;
  notes: string | null;
  status: PurchaseReceiptStatus;
  receivedByUserId: string | null;
  receivedByName: string | null;
  postedAt: string | null;
  postedByUserId: string | null;
  items: PurchaseReceiptItem[];
  canInspect: boolean;
  canAccept: boolean;
  canPostToInventory: boolean;
  canReject: boolean;
  canCancel: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type GoodsReceiptItemPayload = {
  purchaseOrderItemId: string;
  quantityReceived: number;
  quantityRejected?: number | null;
  batchCode?: string | null;
  expiryDate?: string | null;
  serialNumber?: string | null;
  destinationLocation?: string | null;
};

export type GoodsReceiptCreatePayload = {
  purchaseOrderId: string;
  receiptDate: string;
  invoiceNumber?: string | null;
  invoiceSeries?: string | null;
  accessKey?: string | null;
  invoiceIssuedAt?: string | null;
  carrierName?: string | null;
  notes?: string | null;
  items: GoodsReceiptItemPayload[];
};

export type PurchaseReceiptItemPayload = {
  purchaseOrderItemId: string;
  quantityReceived: number;
  quantityRejected?: number | null;
  batchCode?: string | null;
  expiryDate?: string | null;
};

/** Payload do atalho legado POST /purchase-receipts/confirm (cria + aceita + posta em estoque). */
export type PurchaseReceiptCreatePayload = {
  purchaseOrderId: string;
  receiptDate: string;
  invoiceNumber?: string | null;
  notes?: string | null;
  items: PurchaseReceiptItemPayload[];
};

export type PurchaseReceiptDivergenceType =
  | 'QUANTITY'
  | 'QUALITY'
  | 'PRODUCT'
  | 'DOCUMENT'
  | 'OTHER';

export const PURCHASE_RECEIPT_DIVERGENCE_TYPE_LABELS: Record<PurchaseReceiptDivergenceType, string> = {
  QUANTITY: 'Quantidade',
  QUALITY: 'Qualidade',
  PRODUCT: 'Produto',
  DOCUMENT: 'Documento',
  OTHER: 'Outro',
};

export type GoodsReceiptItemInspectionPayload = {
  receiptItemId: string;
  quantityAccepted: number | null;
  divergenceDescription?: string | null;
  divergenceType?: string | null;
};

export type GoodsReceiptInspectionPayload = {
  items: GoodsReceiptItemInspectionPayload[];
};

export type PurchaseReceiptListParams = {
  page?: number;
  size?: number;
  storeId?: string;
  purchaseOrderId?: string;
  supplierId?: string;
  search?: string;
};

export type PurchaseReceiptStatusHistory = {
  id: string;
  fromStatus: PurchaseReceiptStatus | null;
  toStatus: PurchaseReceiptStatus;
  notes: string | null;
  changedAt: string;
  changedBy: string | null;
};
