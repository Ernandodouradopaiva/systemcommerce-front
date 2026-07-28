export type AggregationReportRow = {
  id: string | null;
  code: string | null;
  name: string | null;
  count: number;
  quantity: number;
  amount: number;
};

export type SaleReportRow = {
  id: string;
  saleNumber: string;
  saleDate: string;
  status: string;
  totalAmount: number;
  customerName: string | null;
  sellerName: string | null;
};

export type InventoryReportRow = {
  inventoryId: string;
  productId: string;
  productSku: string;
  productName: string;
  quantity: number;
  minStock: number;
  unitOfMeasure: string;
};

export type StockMovementReportRow = {
  id: string;
  productSku: string;
  productName: string;
  type: string;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  referenceType: string | null;
  createdAt: string;
};

export type PaymentReportRow = {
  id: string;
  method: string;
  amount: number;
  status: string;
  paidAt: string | null;
  externalReference: string | null;
  saleNumber: string;
};

export type CustomerReportRow = {
  id: string;
  name: string;
  document: string;
  type: string;
  status: string;
  createdAt: string;
};

export type ReportType =
  | 'sales'
  | 'sales-by-customer'
  | 'sales-by-product'
  | 'sales-by-seller'
  | 'top-sold'
  | 'inventory-current'
  | 'inventory-below-minimum'
  | 'inventory-movements'
  | 'payments'
  | 'payments-by-method'
  | 'customers';

export type ReportListParams = {
  page?: number;
  size?: number;
  from?: string;
  to?: string;
  status?: string;
  method?: string;
  type?: string;
  productId?: string;
  storeId?: string;
  scope?: 'STORE' | 'MULTI' | 'GLOBAL';
};
