export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'ACTIVATE'
  | 'DEACTIVATE'
  | 'LOGIN'
  | 'LOGIN_FAILURE'
  | 'LOGOUT'
  | 'STATUS_CHANGE'
  | 'STOCK_MOVEMENT'
  | 'OTHER';

export type AuditLog = {
  id: string;
  module: string;
  entityName: string;
  entityId: string | null;
  action: AuditAction | string;
  oldValues: unknown;
  newValues: unknown;
  details: string | null;
  ipAddress: string | null;
  correlationId: string | null;
  storeId?: string | null;
  organizationId?: string | null;
  warehouseId?: string | null;
  sellerProfileId?: string | null;
  employeeId?: string | null;
  performedById: string | null;
  performedByName: string | null;
  performedByLogin: string | null;
  performedAt: string;
};

export type AuditListParams = {
  page?: number;
  size?: number;
  userId?: string;
  module?: string;
  action?: string;
  entity?: string;
  storeId?: string;
  organizationId?: string;
  from?: string;
  to?: string;
};
