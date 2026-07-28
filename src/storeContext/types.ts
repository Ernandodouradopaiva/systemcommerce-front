/** Tipos do contexto de loja (contrato API store-access). */

export type AccessibleStore = {
  storeId: string;
  storeCode: string;
  storeName: string;
  defaultStore: boolean;
  organizationId: string | null;
  active: boolean;
  allowsSales: boolean;
  allowsPos: boolean;
};

export type StoreViewMode = 'STORE' | 'CONSOLIDATED';

export type StoreContextState = {
  stores: AccessibleStore[];
  currentStoreId: string | null;
  currentOrganizationId: string | null;
  defaultStoreId: string | null;
  viewMode: StoreViewMode;
  loading: boolean;
  error: string | null;
  needsSelection: boolean;
};
