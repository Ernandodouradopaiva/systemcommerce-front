export type SaleChannel = 'ADMIN' | 'POS';



export type SaleStatus =

  | 'DRAFT'

  | 'SUSPENDED'

  | 'CONFIRMED'

  | 'PAID'

  | 'PARTIALLY_PAID'

  | 'CANCELLED';



export type SaleItem = {

  id: string;

  productId: string;

  productSku: string;

  productName: string;

  description: string | null;

  quantity: number;

  unitPrice: number;

  discountAmount: number;

  lineSubtotal: number;

  lineTotal: number;

};



export type Sale = {

  id: string;

  saleNumber: string;

  organizationId?: string | null;

  customerId: string | null;

  customerName: string | null;

  sellerId: string;

  sellerName: string;

  sellerProfileId?: string | null;

  sellerCode?: string | null;

  sellerProfileName?: string | null;

  sellerCodeSnapshot?: string | null;

  sellerNameSnapshot?: string | null;

  priceTableId?: string | null;

  saleDate: string;

  status: SaleStatus;

  channel?: SaleChannel | null;

  storeId?: string | null;

  storeCode?: string | null;

  terminalId?: string | null;

  terminalCode?: string | null;

  cashSessionId?: string | null;

  warehouseId?: string | null;

  warehouseCode?: string | null;

  subtotal: number;

  discountAmount: number;

  surchargeAmount: number;

  freightAmount: number;

  totalAmount: number;

  notes: string | null;

  items: SaleItem[];

  /** Flags oficiais da API — não recalcular no client. */

  canEdit: boolean;

  canConfirm: boolean;

  canCancel: boolean;

  canReceivePayment: boolean;

  canSuspend?: boolean;

  version?: number;

  createdAt: string;

  updatedAt: string;

};



export type SaleStatusHistory = {

  id: string;

  fromStatus: SaleStatus | null;

  toStatus: SaleStatus;

  reason: string | null;

  changedAt: string;

  changedById: string | null;

  changedByName: string | null;

};



export type Seller = {

  id: string;

  organizationId: string;

  employeeId: string;

  employeeName: string;

  employeeRegistration: string;

  sellerCode: string;

  status: string;

  maxDiscountPercent: number;

  allowsExternalSale: boolean;

  allowsOtherStores: boolean;

  monthlyTargetAmount: number | null;

  supervisorEmployeeId: string | null;

  enabledAt: string | null;

  disabledAt: string | null;

  notes: string | null;

  active: boolean;

  createdAt: string;

  updatedAt: string;

};



export type SaleWarehouse = {

  id: string;

  storeId: string;

  storeCode: string;

  storeName: string;

  code: string;

  name: string;

  allowsSale: boolean;

  status: string;

  active: boolean;

  createdAt: string;

  updatedAt: string;

};



export type SaleListParams = {

  page?: number;

  size?: number;

  storeId?: string;

  consolidated?: boolean;

  status?: SaleStatus | '';

  channel?: SaleChannel | '';

  customerId?: string;

  sellerId?: string;

  sellerProfileId?: string;

  saleNumber?: string;

  from?: string;

  to?: string;

  search?: string;

};



export type SaleCreatePayload = {

  storeId: string;

  warehouseId: string;

  customerId?: string | null;

  sellerProfileId?: string | null;

  priceTableId?: string | null;

  notes?: string | null;

};



export type SaleSellerPayload = {

  sellerProfileId: string;

  reason?: string | null;

};



export type SaleItemPayload = {

  productId: string;

  quantity: number;

  unitPrice?: number | null;

  discountAmount?: number | null;

  description?: string | null;

};



export type SaleCustomerPayload = { customerId: string };

export type SaleDiscountPayload = { discountAmount: number };

export type SaleFreightPayload = {

  freightAmount?: number | null;

  surchargeAmount?: number | null;

};

export type SaleCancelPayload = { reason: string };


