export type SellerStatus = 'ACTIVE' | 'INACTIVE';

export type SellerStoreAssignmentStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export type Seller = {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeName?: string | null;
  employeeRegistration?: string | null;
  sellerCode: string;
  status: SellerStatus;
  maxDiscountPercent?: number | string | null;
  allowsExternalSale?: boolean;
  allowsOtherStores?: boolean;
  monthlyTargetAmount?: number | string | null;
  defaultCommissionPercent?: number | string | null;
  supervisorEmployeeId?: string | null;
  enabledAt?: string | null;
  disabledAt?: string | null;
  notes?: string | null;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type SellerStoreAssignment = {
  id: string;
  sellerProfileId: string;
  storeId: string;
  storeCode?: string | null;
  storeName?: string | null;
  startDate: string;
  endDate?: string | null;
  primaryAssignment?: boolean;
  temporaryAssignment?: boolean;
  allowsRegisterSale?: boolean;
  maxDiscountPercent?: number | string | null;
  targetAmount?: number | string | null;
  status: SellerStoreAssignmentStatus | string;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type SellerDiscountLimit = {
  sellerProfileId: string;
  storeId?: string | null;
  profileMaxDiscountPercent?: number | string | null;
  storeMaxDiscountPercent?: number | string | null;
  effectiveMaxDiscountPercent?: number | string | null;
};

export type SellerListParams = {
  page?: number;
  size?: number;
  organizationId?: string;
  status?: SellerStatus | '';
  search?: string;
};

export type SellerEnablePayload = {
  employeeId: string;
  sellerCode: string;
  maxDiscountPercent?: number;
  allowsExternalSale?: boolean;
  allowsOtherStores?: boolean;
  monthlyTargetAmount?: number;
  defaultCommissionPercent?: number;
  supervisorEmployeeId?: string;
  notes?: string;
};

export type SellerUpdatePayload = {
  sellerCode: string;
  maxDiscountPercent?: number;
  allowsExternalSale?: boolean;
  allowsOtherStores?: boolean;
  monthlyTargetAmount?: number;
  defaultCommissionPercent?: number;
  supervisorEmployeeId?: string;
  notes?: string;
};

export type SellerStoreAuthorizePayload = {
  storeId: string;
  startDate: string;
  endDate?: string;
  primary?: boolean;
  temporary?: boolean;
  allowsRegisterSale?: boolean;
  maxDiscountPercent?: number;
  targetAmount?: number;
  notes?: string;
};

export function sellerStatusLabel(status: SellerStatus | string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Ativo';
    case 'INACTIVE':
      return 'Inativo';
    default:
      return status;
  }
}

export function sellerStatusColor(status: SellerStatus): 'success' | 'default' {
  return status === 'ACTIVE' ? 'success' : 'default';
}

export function sellerAssignmentStatusLabel(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Vigente';
    case 'REVOKED':
      return 'Revogada';
    case 'EXPIRED':
      return 'Expirada';
    default:
      return status;
  }
}

export function formatPercent(value: number | string | null | undefined): string {
  if (value == null || value === '') {
    return '—';
  }
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num)) {
    return String(value);
  }
  return `${num.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}
