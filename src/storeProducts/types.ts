export type StoreProductStatus = 'ENABLED' | 'BLOCKED' | 'DISABLED';



export type StoreProduct = {

  id: string;

  storeId: string;

  storeCode: string;

  storeName: string;

  productId: string;

  productSku: string;

  productName: string;

  status: StoreProductStatus;

  allowsSale: boolean;

  allowsPosSale: boolean;

  allowsErpSale: boolean;

  localInternalCode: string | null;

  localBarcode: string | null;

  localDefaultPrice: number | null;

  localMinStock: number | null;

  localMaxStock: number | null;

  allowNegativeStock: boolean;

  physicalLocation: string | null;

  aisle: string | null;

  shelf: string | null;

  displayPosition: string | null;

  commercializationStart: string | null;

  commercializationEnd: string | null;

  blockReason: string | null;

  active: boolean;

  createdAt: string;

  updatedAt: string;

  version: number;

};


