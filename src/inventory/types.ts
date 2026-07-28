export type MovementType =
  | 'ENTRY'
  | 'EXIT'
  | 'ADJUSTMENT_POSITIVE'
  | 'ADJUSTMENT_NEGATIVE'
  | 'SALE'
  | 'SALE_CANCEL'
  | 'FUTURE_RETURN'
  | 'CORRECTION'
  | 'TRANSFER_OUT'
  | 'TRANSFER_IN'
  | 'TRANSFER_IN_TRANSIT'
  | 'PURCHASE'
  | 'PURCHASE_CANCEL'
  | 'CUSTOMER_RETURN'
  | 'SUPPLIER_RETURN'
  | 'INVENTORY'
  | 'PRODUCTION'
  | 'INTERNAL_CONSUMPTION';



export type StockEffect = 'INCREASE' | 'DECREASE';



export type InventoryBalance = {

  inventoryId: string;

  productId: string;

  productSku: string;

  productName: string;

  unitOfMeasure: string;

  storeId?: string;

  storeCode?: string;

  warehouseId?: string;

  warehouseCode?: string;

  warehouseName?: string;

  physicalQuantity: number;

  availableQuantity: number;

  reservedQuantity: number;

  blockedQuantity: number;

  inTransitQuantity: number;

  minStock: number;

  maxStock?: number;

  reorderPoint?: number;

  stockBelowMinimum: boolean;

  allowNegativeStock: boolean;

  version: number;

  updatedAt: string;

};



export type InventoryConsolidatedBalance = {

  productId: string;

  productSku: string;

  productName: string;

  physicalQuantity: number;

  availableQuantity: number;

  reservedQuantity: number;

  blockedQuantity: number;

  inTransitQuantity: number;

  balancesByWarehouse: InventoryBalance[];

};



export type InventoryAvailability = {

  productId: string;

  storeId: string;

  warehouseId: string;

  availableQuantity: number;

  physicalQuantity: number;

  reservedQuantity: number;

  blockedQuantity: number;

  inTransitQuantity: number;

  availableForSale: boolean;

  message: string | null;

};



export type InventoryMovement = {

  id: string;

  productId: string;

  productSku: string;

  productName: string;

  warehouseId?: string;

  warehouseCode?: string;

  type: MovementType;

  quantity: number;

  previousBalance: number;

  newBalance: number;

  origin: string | null;

  originId: string | null;

  reason: string | null;

  adjustmentReasonId: string | null;

  adjustmentReasonCode: string | null;

  adjustmentReasonDescription: string | null;

  observation: string | null;

  userId: string | null;

  userName: string | null;

  createdAt: string;

};



export type InventoryAdjustmentReason = {

  id: string;

  code: string;

  description: string;

  active: boolean;

};



export type InventoryEntryPayload = {

  productId: string;

  quantity: number;

  observation?: string | null;

  futureReturn?: boolean;

};



export type InventoryExitPayload = {

  productId: string;

  quantity: number;

  observation?: string | null;

};



export type InventoryAdjustmentPayload = {

  productId: string;

  quantity: number;

  type: 'ADJUSTMENT_POSITIVE' | 'ADJUSTMENT_NEGATIVE' | 'CORRECTION';

  effect?: StockEffect;

  reasonId: string;

  observation?: string | null;

};



export type InventoryListParams = {

  page?: number;

  size?: number;

  productId?: string;

  storeId?: string;

  warehouseId?: string;

  search?: string;

  belowMinimum?: boolean;

};



export type InventoryMovementListParams = {

  page?: number;

  size?: number;

  productId?: string;

  storeId?: string;

  warehouseId?: string;

  type?: MovementType | '';

  from?: string;

  to?: string;

};


