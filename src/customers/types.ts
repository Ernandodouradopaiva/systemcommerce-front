export type CustomerType = 'PF' | 'PJ';
export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type CustomerClassification = 'REGULAR' | 'VIP' | 'WHOLESALE' | 'RESELLER' | 'GOVERNMENT' | 'OTHER';
export type RegistrationOrigin = 'ERP' | 'POS' | 'IMPORT' | 'ONLINE' | 'OTHER';

export type Customer = {
  id: string;
  type: CustomerType;
  name: string;
  tradeName: string | null;
  document: string;
  stateRegistration: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  birthDate: string | null;
  notes: string | null;
  status: CustomerStatus;
  active: boolean;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  classification: CustomerClassification | null;
  registrationOrigin: RegistrationOrigin;
  commercialNotes: string | null;
  creditLimit: number;
  delinquencyIndicator: boolean;
  blockedAt: string | null;
  blockedReason: string | null;
  allowQuoteWhenBlocked: boolean;
  municipalRegistration: string | null;
  usableForSale: boolean;
  usableForQuote: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerPayload = {
  type: CustomerType;
  name: string;
  tradeName?: string | null;
  document: string;
  stateRegistration?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  birthDate?: string | null;
  notes?: string | null;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  classification?: CustomerClassification | null;
  registrationOrigin?: RegistrationOrigin | null;
  commercialNotes?: string | null;
  municipalRegistration?: string | null;
  allowQuoteWhenBlocked?: boolean | null;
  storeId?: string | null;
};

export type CustomerListParams = {
  page?: number;
  size?: number;
  name?: string;
  document?: string;
  status?: CustomerStatus | '';
  search?: string;
};

export type AddressType = 'COMMERCIAL' | 'BILLING' | 'DELIVERY' | 'OTHER';

export type CustomerAddress = {
  id: string;
  customerId: string;
  type: AddressType;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  isDefault: boolean;
  notes: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerAddressPayload = {
  type: AddressType;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  isDefault?: boolean;
  notes?: string | null;
};

export type ContactType = 'GENERAL' | 'FINANCIAL' | 'COMMERCIAL' | 'OTHER';

export type CustomerContact = {
  id: string;
  customerId: string;
  type: ContactType;
  name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  roleDescription: string | null;
  isDefault: boolean;
  notes: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerContactPayload = {
  type: ContactType;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  roleDescription?: string | null;
  isDefault?: boolean;
  notes?: string | null;
};

export type CustomerCommercialCondition = {
  id: string;
  customerId: string;
  paymentTermDays: number | null;
  paymentCondition: string | null;
  priceTableId: string | null;
  priceTableName: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomerCommercialConditionPayload = {
  paymentTermDays?: number | null;
  paymentCondition?: string | null;
  priceTableId?: string | null;
  notes?: string | null;
};

export type ConsentType = 'MARKETING' | 'DATA_PROCESSING' | 'OTHER';

export type CustomerConsent = {
  id: string;
  customerId: string;
  type: ConsentType;
  granted: boolean;
  grantedAt: string | null;
  revokedAt: string | null;
  notes: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerConsentPayload = {
  type: ConsentType;
  granted: boolean;
  notes?: string | null;
};

export type CustomerStatusHistoryEntry = {
  id: string;
  customerId: string;
  previousStatus: CustomerStatus | null;
  newStatus: CustomerStatus;
  reason: string | null;
  changedByUserId: string | null;
  changedByUserName: string | null;
  changedAt: string;
};

export type CustomerStoreRelationship = {
  id: string;
  customerId: string;
  customerName: string;
  customerDocument: string;
  storeId: string;
  storeCode: string;
  storeName: string;
  firstServiceAt: string | null;
  lastPurchaseAt: string | null;
  preferredSellerProfileId: string | null;
  preferredSellerCode: string | null;
  localNotes: string | null;
  creditLimitOverride: number | null;
  status: 'ACTIVE' | 'INACTIVE';
  active: boolean;
  createdAt: string;
  updatedAt: string;
};
