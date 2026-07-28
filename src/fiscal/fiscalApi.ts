import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type FiscalEnvironment = 'HOMOLOGATION' | 'PRODUCTION';
export type FiscalStatus = 'ACTIVE' | 'INACTIVE';

export type FiscalEstablishment = {
  id: string;
  organizationId: string;
  storeId: string;
  storeCode?: string;
  legalName: string;
  tradeName?: string | null;
  cnpj: string;
  stateRegistration?: string | null;
  municipalRegistration?: string | null;
  cnaePrincipal?: string | null;
  ibgeCityCode: string;
  uf: string;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
  taxRegime: string;
  crt: number;
  taxpayerIndicator: string;
  fiscalEnvironment: FiscalEnvironment;
  defaultNfeSeries?: string | null;
  defaultNfceSeries?: string | null;
  allowsNfe: boolean;
  allowsNfce: boolean;
  status: FiscalStatus;
  usable: boolean;
  accreditationDate?: string | null;
  version?: number;
};

export type FiscalEstablishmentAvailability = {
  establishmentId: string;
  usable: boolean;
  canEmitNfe: boolean;
  canEmitNfce: boolean;
  environment: FiscalEnvironment;
  issues: string[];
};

export type DigitalCertificate = {
  id: string;
  organizationId: string;
  type: 'A1' | 'A3';
  holderName?: string | null;
  cnpj?: string | null;
  issuerName?: string | null;
  serialNumber?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
  status: string;
  storageRef: string;
  thumbprint: string;
  hasKeystore: boolean;
  passwordConfigured: boolean;
  lastTestedAt?: string | null;
  lastTestResult?: string | null;
};

export type FiscalTaxCatalog = {
  id: string;
  catalogType: string;
  code: string;
  description: string;
  uf?: string | null;
  validFrom: string;
  validUntil?: string | null;
  catalogVersion: string;
  source?: string | null;
  status: string;
};

export type ProductFiscalProfile = {
  id: string;
  productId: string;
  organizationId: string;
  storeId?: string | null;
  uf?: string | null;
  ncmCode: string;
  cestCode?: string | null;
  exTipi?: string | null;
  originCode: string;
  commercialUom?: string | null;
  taxableUom?: string | null;
  conversionFactor: number | string;
  gtinCommercial?: string | null;
  gtinTaxable?: string | null;
  ipiFraming?: string | null;
  relevantScaleIndicator?: string | null;
  manufacturerCnpj?: string | null;
  benefitCode?: string | null;
  status: FiscalStatus;
  validFrom: string;
  validUntil?: string | null;
};

export type ProductFiscalProfileCreate = {
  productId: string;
  organizationId: string;
  storeId?: string | null;
  uf?: string | null;
  ncmCode: string;
  cestCode?: string | null;
  exTipi?: string | null;
  originCode: string;
  commercialUom?: string | null;
  taxableUom?: string | null;
  conversionFactor?: number | null;
  gtinCommercial?: string | null;
  gtinTaxable?: string | null;
  ipiFraming?: string | null;
  relevantScaleIndicator?: string | null;
  manufacturerCnpj?: string | null;
  benefitCode?: string | null;
  validFrom: string;
  validUntil?: string | null;
};

export const fiscalApi = {
  listEstablishments: (params?: { organizationId?: string; storeId?: string; status?: string }) =>
    http.get<PageResponse<FiscalEstablishment>>('/api/v1/fiscal/establishments', { params }),

  getEstablishment: (id: string) =>
    http.get<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}`),

  createEstablishment: (body: Record<string, unknown>) =>
    http.post<ApiResponse<FiscalEstablishment>>('/api/v1/fiscal/establishments', body),

  updateEstablishment: (id: string, body: Record<string, unknown>) =>
    http.put<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}`, body),

  validateEstablishment: (id: string) =>
    http.post<ApiResponse<FiscalEstablishmentAvailability>>(`/api/v1/fiscal/establishments/${id}/validate`),

  activateEstablishment: (id: string) =>
    http.post<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}/activate`),

  inactivateEstablishment: (id: string) =>
    http.post<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}/inactivate`),

  setEnvironment: (id: string, environment: FiscalEnvironment) =>
    http.post<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}/environment`, {
      environment,
    }),

  setSeries: (id: string, body: { nfeSeries?: string; nfceSeries?: string }) =>
    http.put<ApiResponse<FiscalEstablishment>>(`/api/v1/fiscal/establishments/${id}/series`, body),

  availability: (id: string) =>
    http.get<ApiResponse<FiscalEstablishmentAvailability>>(
      `/api/v1/fiscal/establishments/${id}/availability`,
    ),

  listCertificates: (params?: { organizationId?: string; status?: string }) =>
    http.get<PageResponse<DigitalCertificate>>('/api/v1/fiscal/certificates', { params }),

  uploadCertificate: (form: FormData) =>
    http.post<ApiResponse<DigitalCertificate>>('/api/v1/fiscal/certificates', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  testCertificate: (id: string) =>
    http.post<ApiResponse<{ success: boolean; message?: string }>>(
      `/api/v1/fiscal/certificates/${id}/test-signature`,
    ),

  activateCertificate: (id: string, body: { establishmentId: string; environment: FiscalEnvironment }) =>
    http.post<ApiResponse<DigitalCertificate>>(`/api/v1/fiscal/certificates/${id}/activate`, body),

  revokeCertificate: (id: string) =>
    http.post<ApiResponse<DigitalCertificate>>(`/api/v1/fiscal/certificates/${id}/revoke`),

  listTaxCatalogs: (params?: {
    catalogType?: string;
    code?: string;
    uf?: string;
    onlyValidOn?: string;
    size?: number;
  }) => http.get<PageResponse<FiscalTaxCatalog>>('/api/v1/fiscal/tax-catalogs', { params }),

  listProductProfiles: (productId: string) =>
    http.get<ApiResponse<ProductFiscalProfile[]>>(
      `/api/v1/fiscal/product-profiles/by-product/${productId}`,
    ),

  createProductProfile: (body: ProductFiscalProfileCreate) =>
    http.post<ApiResponse<ProductFiscalProfile>>('/api/v1/fiscal/product-profiles', body),

  updateProductProfile: (id: string, body: Partial<ProductFiscalProfileCreate>) =>
    http.put<ApiResponse<ProductFiscalProfile>>(`/api/v1/fiscal/product-profiles/${id}`, body),

  activateProductProfile: (id: string) =>
    http.post<ApiResponse<ProductFiscalProfile>>(`/api/v1/fiscal/product-profiles/${id}/activate`),

  inactivateProductProfile: (id: string) =>
    http.post<ApiResponse<ProductFiscalProfile>>(`/api/v1/fiscal/product-profiles/${id}/inactivate`),
};
