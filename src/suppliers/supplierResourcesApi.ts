import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';
import type {
  SupplierAddress,
  SupplierAddressPayload,
  SupplierBankAccount,
  SupplierBankAccountPayload,
  SupplierCommercialCondition,
  SupplierCommercialConditionPayload,
  SupplierContact,
  SupplierContactPayload,
  SupplierDocumentMeta,
  SupplierDocumentPayload,
  SupplierProductLink,
  SupplierProductLinkPayload,
  SupplierStoreCondition,
  SupplierStoreConditionPayload,
} from '@/suppliers/types';

export const supplierAddressesApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierAddress[]>>(`/api/v1/suppliers/${supplierId}/addresses`);
  },
  create(supplierId: string, payload: SupplierAddressPayload) {
    return http.post<ApiResponse<SupplierAddress>>(`/api/v1/suppliers/${supplierId}/addresses`, payload);
  },
  update(supplierId: string, addressId: string, payload: SupplierAddressPayload) {
    return http.put<ApiResponse<SupplierAddress>>(
      `/api/v1/suppliers/${supplierId}/addresses/${addressId}`,
      payload,
    );
  },
  delete(supplierId: string, addressId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/addresses/${addressId}`);
  },
};

export const supplierContactsApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierContact[]>>(`/api/v1/suppliers/${supplierId}/contacts`);
  },
  create(supplierId: string, payload: SupplierContactPayload) {
    return http.post<ApiResponse<SupplierContact>>(`/api/v1/suppliers/${supplierId}/contacts`, payload);
  },
  update(supplierId: string, contactId: string, payload: SupplierContactPayload) {
    return http.put<ApiResponse<SupplierContact>>(
      `/api/v1/suppliers/${supplierId}/contacts/${contactId}`,
      payload,
    );
  },
  delete(supplierId: string, contactId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/contacts/${contactId}`);
  },
};

export const supplierBankAccountsApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierBankAccount[]>>(`/api/v1/suppliers/${supplierId}/bank-accounts`);
  },
  create(supplierId: string, payload: SupplierBankAccountPayload) {
    return http.post<ApiResponse<SupplierBankAccount>>(
      `/api/v1/suppliers/${supplierId}/bank-accounts`,
      payload,
    );
  },
  update(supplierId: string, accountId: string, payload: SupplierBankAccountPayload) {
    return http.put<ApiResponse<SupplierBankAccount>>(
      `/api/v1/suppliers/${supplierId}/bank-accounts/${accountId}`,
      payload,
    );
  },
  delete(supplierId: string, accountId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/bank-accounts/${accountId}`);
  },
};

export const supplierCommercialConditionApi = {
  get(supplierId: string) {
    return http.get<ApiResponse<SupplierCommercialCondition | null>>(
      `/api/v1/suppliers/${supplierId}/commercial-conditions`,
    );
  },
  upsert(supplierId: string, payload: SupplierCommercialConditionPayload) {
    return http.put<ApiResponse<SupplierCommercialCondition>>(
      `/api/v1/suppliers/${supplierId}/commercial-conditions`,
      payload,
    );
  },
};

export const supplierStoreConditionsApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierStoreCondition[]>>(`/api/v1/suppliers/${supplierId}/store-conditions`);
  },
  create(supplierId: string, payload: SupplierStoreConditionPayload) {
    return http.post<ApiResponse<SupplierStoreCondition>>(
      `/api/v1/suppliers/${supplierId}/store-conditions`,
      payload,
    );
  },
  update(supplierId: string, conditionId: string, payload: SupplierStoreConditionPayload) {
    return http.put<ApiResponse<SupplierStoreCondition>>(
      `/api/v1/suppliers/${supplierId}/store-conditions/${conditionId}`,
      payload,
    );
  },
  delete(supplierId: string, conditionId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/store-conditions/${conditionId}`);
  },
};

export const supplierProductsApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierProductLink[]>>(`/api/v1/suppliers/${supplierId}/products`);
  },
  create(supplierId: string, payload: SupplierProductLinkPayload) {
    return http.post<ApiResponse<SupplierProductLink>>(`/api/v1/suppliers/${supplierId}/products`, payload);
  },
  update(supplierId: string, linkId: string, payload: SupplierProductLinkPayload) {
    return http.put<ApiResponse<SupplierProductLink>>(
      `/api/v1/suppliers/${supplierId}/products/${linkId}`,
      payload,
    );
  },
  delete(supplierId: string, linkId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/products/${linkId}`);
  },
};

export const supplierDocumentsApi = {
  list(supplierId: string) {
    return http.get<ApiResponse<SupplierDocumentMeta[]>>(`/api/v1/suppliers/${supplierId}/documents`);
  },
  create(supplierId: string, payload: SupplierDocumentPayload) {
    return http.post<ApiResponse<SupplierDocumentMeta>>(`/api/v1/suppliers/${supplierId}/documents`, payload);
  },
  delete(supplierId: string, documentId: string) {
    return http.delete(`/api/v1/suppliers/${supplierId}/documents/${documentId}`);
  },
};
