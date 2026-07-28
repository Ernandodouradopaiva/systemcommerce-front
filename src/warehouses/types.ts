export type WarehouseStatus = 'ACTIVE' | 'INACTIVE';

export type WarehouseType =
  | 'CENTRAL'
  | 'SALE'
  | 'RETURN'
  | 'DAMAGE'
  | 'QUARANTINE'
  | 'VIRTUAL'
  | 'OTHER';

export const WAREHOUSE_TYPE_LABELS: Record<WarehouseType, string> = {
  CENTRAL: 'Central',
  SALE: 'Venda',
  RETURN: 'Devolução',
  DAMAGE: 'Avaria',
  QUARANTINE: 'Quarentena',
  VIRTUAL: 'Virtual',
  OTHER: 'Outro',
};

export type Warehouse = {
  id: string;
  storeId: string;
  storeCode: string | null;
  storeName: string | null;
  code: string;
  name: string;
  allowsSale: boolean;
  status: WarehouseStatus;
  warehouseType: WarehouseType;
  central: boolean;
  virtualWarehouse: boolean;
  blockedForMovement: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type WarehousePayload = {
  storeId: string;
  code: string;
  name: string;
  allowsSale?: boolean;
  warehouseType: WarehouseType;
  central?: boolean;
  virtualWarehouse?: boolean;
  blockedForMovement?: boolean;
};

export type WarehouseListParams = {
  page?: number;
  size?: number;
  storeId?: string;
  status?: WarehouseStatus | '';
  allowsSale?: boolean;
  search?: string;
};

export type ZoneStatus = 'ACTIVE' | 'INACTIVE';

export type WarehouseZone = {
  id: string;
  warehouseId: string;
  code: string;
  name: string;
  status: ZoneStatus;
  active: boolean;
};

export type WarehouseZonePayload = {
  code: string;
  name: string;
};

export type WarehouseAisle = {
  id: string;
  zoneId: string;
  code: string;
  name: string | null;
  active: boolean;
};

export type WarehouseAislePayload = {
  code: string;
  name?: string | null;
};

export type WarehouseRack = {
  id: string;
  aisleId: string;
  code: string;
  name: string | null;
  active: boolean;
};

export type WarehouseRackPayload = {
  code: string;
  name?: string | null;
};

export type WarehouseShelf = {
  id: string;
  rackId: string;
  code: string;
  name: string | null;
  active: boolean;
};

export type WarehouseShelfPayload = {
  code: string;
  name?: string | null;
};

export type LocationStatus = 'ACTIVE' | 'INACTIVE';

export type StorageLocation = {
  id: string;
  warehouseId: string;
  zoneId: string | null;
  aisleId: string | null;
  rackId: string | null;
  shelfId: string | null;
  code: string;
  barcode: string | null;
  status: LocationStatus;
  trackBalance: boolean;
  active: boolean;
};

export type StorageLocationPayload = {
  code: string;
  barcode?: string | null;
  zoneId?: string | null;
  aisleId?: string | null;
  rackId?: string | null;
  shelfId?: string | null;
  trackBalance?: boolean;
};
