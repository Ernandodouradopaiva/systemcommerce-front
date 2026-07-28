export type SalesOrderStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'PICKING'
  | 'PICKED'
  | 'INVOICED'
  | 'DELIVERED'
  | 'CANCELLED';

export const SALES_ORDER_STATUS_LABELS: Record<SalesOrderStatus, string> = {
  DRAFT: 'Rascunho',
  PENDING_APPROVAL: 'Aguardando aprovação',
  APPROVED: 'Aprovado',
  PICKING: 'Em separação',
  PICKED: 'Separado',
  INVOICED: 'Faturado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

export type SalesOrderItem = {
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
};

export type SalesOrder = {
  id: string;
  orderNumber: string;
  organizationId: string;
  storeId: string;
  storeCode: string;
  warehouseId: string | null;
  warehouseCode: string | null;
  quoteId: string | null;
  customerId: string | null;
  customerName: string | null;
  sellerId: string | null;
  sellerName: string | null;
  carrierName: string | null;
  status: SalesOrderStatus;
  notes: string | null;
  reserveStock: boolean;
  subtotalAmount: number | string;
  discountAmount: number | string;
  freightAmount: number | string;
  totalAmount: number | string;
  generatedSaleId: string | null;
  items: SalesOrderItem[];
  canEdit: boolean;
  canCancel: boolean;
  canGenerateSale: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type SalesOrderItemPayload = {
  productId: string;
  quantity: number;
  unitPrice?: number | null;
  discountAmount?: number | null;
  description?: string | null;
};

export type SalesOrderCreatePayload = {
  storeId: string;
  warehouseId?: string | null;
  quoteId?: string | null;
  customerId?: string | null;
  sellerId?: string | null;
  carrierName?: string | null;
  notes?: string | null;
  reserveStock?: boolean;
  discountAmount?: number | null;
  freightAmount?: number | null;
  items: SalesOrderItemPayload[];
};

export type SalesOrderUpdatePayload = {
  warehouseId?: string | null;
  customerId?: string | null;
  sellerId?: string | null;
  carrierName?: string | null;
  notes?: string | null;
  reserveStock?: boolean;
  discountAmount?: number | null;
  freightAmount?: number | null;
  items: SalesOrderItemPayload[];
};

export type SalesOrderListParams = {
  page?: number;
  size?: number;
  status?: SalesOrderStatus | '';
  storeId?: string;
  customerId?: string;
  search?: string;
};

export type GeneratedSale = {
  id: string;
  saleNumber?: string;
};

export type SalesOrderBillingEventType =
  | 'BILLING_STARTED'
  | 'SALE_CREATED'
  | 'SALE_CONFIRMED'
  | 'STOCK_MOVED'
  | 'BILLING_COMPLETED';

export const SALES_ORDER_BILLING_EVENT_LABELS: Record<SalesOrderBillingEventType, string> = {
  BILLING_STARTED: 'Faturamento iniciado',
  SALE_CREATED: 'Venda criada',
  SALE_CONFIRMED: 'Venda confirmada',
  STOCK_MOVED: 'Estoque movimentado',
  BILLING_COMPLETED: 'Faturamento concluído',
};

export type SalesOrderBillingHistoryEntry = {
  id: string;
  salesOrderId: string;
  saleId: string | null;
  eventType: SalesOrderBillingEventType | string;
  notes: string | null;
  occurredAt: string;
  performedBy: string | null;
};
