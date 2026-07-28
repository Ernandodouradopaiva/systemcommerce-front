export type SupplierType = 'PF' | 'PJ';
export type SupplierStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type TaxContributorIndicator = 'CONTRIBUTOR' | 'EXEMPT' | 'NON_CONTRIBUTOR';

export type Supplier = {
  id: string;
  code: string;
  type: SupplierType;
  document: string;
  stateRegistration: string | null;
  legalName: string;
  tradeName: string | null;
  contactName: string | null;
  phone: string | null;
  mobile: string | null;
  email: string | null;
  website: string | null;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  notes: string | null;
  municipalRegistration: string | null;
  taxContributorIndicator: TaxContributorIndicator | null;
  category: string | null;
  status: SupplierStatus;
  blockedAt: string | null;
  blockedReason: string | null;
  active: boolean;
  registeredAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SupplierPayload = {
  code: string;
  type: SupplierType;
  document: string;
  stateRegistration?: string | null;
  legalName: string;
  tradeName?: string | null;
  contactName?: string | null;
  phone?: string | null;
  mobile?: string | null;
  email?: string | null;
  website?: string | null;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  notes?: string | null;
  municipalRegistration?: string | null;
  taxContributorIndicator?: TaxContributorIndicator | null;
  category?: string | null;
};

export type SupplierListParams = {
  page?: number;
  size?: number;
  code?: string;
  name?: string;
  document?: string;
  status?: SupplierStatus | '';
  search?: string;
};

export type SupplierAddressType = 'COMMERCIAL' | 'BILLING' | 'DELIVERY' | 'OTHER';

export type SupplierAddress = {
  id: string;
  supplierId: string;
  type: SupplierAddressType;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  primary: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierAddressPayload = {
  type: SupplierAddressType;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  primary?: boolean;
};

export type SupplierContactType = 'GENERAL' | 'FINANCIAL' | 'COMMERCIAL' | 'OTHER';

export type SupplierContact = {
  id: string;
  supplierId: string;
  type: SupplierContactType;
  name: string;
  phone: string | null;
  email: string | null;
  role: string | null;
  primary: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierContactPayload = {
  type: SupplierContactType;
  name: string;
  phone?: string | null;
  email?: string | null;
  role?: string | null;
  primary?: boolean;
};

export type SupplierBankAccountType = 'CHECKING' | 'SAVINGS';

export type SupplierBankAccount = {
  id: string;
  supplierId: string;
  bankCode: string | null;
  agency: string | null;
  account: string | null;
  accountType: SupplierBankAccountType | null;
  pixKey: string | null;
  holderName: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierBankAccountPayload = {
  bankCode?: string | null;
  agency?: string | null;
  account?: string | null;
  accountType?: SupplierBankAccountType | null;
  pixKey?: string | null;
  holderName?: string | null;
  active?: boolean;
};

export type SupplierCommercialCondition = {
  id: string;
  supplierId: string;
  paymentTermDays: number | null;
  paymentCondition: string | null;
  preferredCarrierName: string | null;
  minOrderAmount: number | null;
  averageLeadTimeDays: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SupplierCommercialConditionPayload = {
  paymentTermDays?: number | null;
  paymentCondition?: string | null;
  preferredCarrierName?: string | null;
  minOrderAmount?: number | null;
  averageLeadTimeDays?: number | null;
  notes?: string | null;
};

export type SupplierStoreCondition = {
  id: string;
  supplierId: string;
  storeId: string;
  storeCode: string | null;
  storeName: string | null;
  notes: string | null;
  paymentTermDays: number | null;
  paymentCondition: string | null;
  minOrderAmount: number | null;
  averageLeadTimeDays: number | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierStoreConditionPayload = {
  storeId: string;
  notes?: string | null;
  paymentTermDays?: number | null;
  paymentCondition?: string | null;
  minOrderAmount?: number | null;
  averageLeadTimeDays?: number | null;
  active?: boolean;
};

export type SupplierProductLink = {
  id: string;
  supplierId: string;
  productId: string;
  productSku: string | null;
  productName: string | null;
  supplierSku: string | null;
  lastPurchasePrice: number | null;
  leadTimeDays: number | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierProductLinkPayload = {
  productId: string;
  supplierSku?: string | null;
  lastPurchasePrice?: number | null;
  leadTimeDays?: number | null;
  active?: boolean;
};

export type SupplierStatusHistoryEntry = {
  id: string;
  supplierId: string;
  fromStatus: SupplierStatus | null;
  toStatus: SupplierStatus;
  notes: string | null;
  changedAt: string;
  changedByUserId: string | null;
  changedByUserName: string | null;
};

export type SupplierDocumentMeta = {
  id: string;
  supplierId: string;
  name: string;
  type: string | null;
  fileRef: string | null;
  uploadedAt: string;
  active: boolean;
};

export type SupplierDocumentPayload = {
  name: string;
  type?: string | null;
  fileRef?: string | null;
};
