import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  Customer,
  CustomerAddress,
  CustomerAddressPayload,
  CustomerCommercialCondition,
  CustomerCommercialConditionPayload,
  CustomerConsent,
  CustomerConsentPayload,
  CustomerContact,
  CustomerContactPayload,
  CustomerListParams,
  CustomerPayload,
  CustomerStatusHistoryEntry,
  CustomerStoreRelationship,
} from '@/customers/types';

export const customersApi = {
  list(params: CustomerListParams = {}) {
    return http.get<PageResponse<Customer>>('/api/v1/customers', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 10,
        name: params.name || undefined,
        document: params.document || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Customer>>(`/api/v1/customers/${id}`);
  },

  create(payload: CustomerPayload) {
    return http.post<ApiResponse<Customer>>('/api/v1/customers', payload);
  },

  update(id: string, payload: CustomerPayload) {
    return http.put<ApiResponse<Customer>>(`/api/v1/customers/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Customer>>(`/api/v1/customers/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Customer>>(`/api/v1/customers/${id}/inactivate`);
  },

  block(id: string, reason: string) {
    return http.patch<ApiResponse<Customer>>(`/api/v1/customers/${id}/block`, { reason });
  },

  unblock(id: string) {
    return http.patch<ApiResponse<Customer>>(`/api/v1/customers/${id}/unblock`);
  },

  statusHistory(id: string, page = 0, size = 50) {
    return http.get<PageResponse<CustomerStatusHistoryEntry>>(`/api/v1/customers/${id}/status-history`, {
      params: { page, size },
    });
  },

  listAddresses(customerId: string) {
    return http.get<ApiResponse<CustomerAddress[]>>(`/api/v1/customers/${customerId}/addresses`);
  },

  createAddress(customerId: string, payload: CustomerAddressPayload) {
    return http.post<ApiResponse<CustomerAddress>>(`/api/v1/customers/${customerId}/addresses`, payload);
  },

  updateAddress(customerId: string, addressId: string, payload: CustomerAddressPayload) {
    return http.put<ApiResponse<CustomerAddress>>(
      `/api/v1/customers/${customerId}/addresses/${addressId}`,
      payload,
    );
  },

  deleteAddress(customerId: string, addressId: string) {
    return http.delete<void>(`/api/v1/customers/${customerId}/addresses/${addressId}`);
  },

  listContacts(customerId: string) {
    return http.get<ApiResponse<CustomerContact[]>>(`/api/v1/customers/${customerId}/contacts`);
  },

  createContact(customerId: string, payload: CustomerContactPayload) {
    return http.post<ApiResponse<CustomerContact>>(`/api/v1/customers/${customerId}/contacts`, payload);
  },

  updateContact(customerId: string, contactId: string, payload: CustomerContactPayload) {
    return http.put<ApiResponse<CustomerContact>>(
      `/api/v1/customers/${customerId}/contacts/${contactId}`,
      payload,
    );
  },

  deleteContact(customerId: string, contactId: string) {
    return http.delete<void>(`/api/v1/customers/${customerId}/contacts/${contactId}`);
  },

  getCommercialCondition(customerId: string) {
    return http.get<ApiResponse<CustomerCommercialCondition | null>>(
      `/api/v1/customers/${customerId}/commercial-condition`,
    );
  },

  upsertCommercialCondition(customerId: string, payload: CustomerCommercialConditionPayload) {
    return http.put<ApiResponse<CustomerCommercialCondition>>(
      `/api/v1/customers/${customerId}/commercial-condition`,
      payload,
    );
  },

  listConsents(customerId: string) {
    return http.get<ApiResponse<CustomerConsent[]>>(`/api/v1/customers/${customerId}/consents`);
  },

  createConsent(customerId: string, payload: CustomerConsentPayload) {
    return http.post<ApiResponse<CustomerConsent>>(`/api/v1/customers/${customerId}/consents`, payload);
  },

  revokeConsent(customerId: string, consentId: string) {
    return http.patch<ApiResponse<CustomerConsent>>(
      `/api/v1/customers/${customerId}/consents/${consentId}/revoke`,
    );
  },

  listStoreRelationships(customerId: string) {
    return http.get<PageResponse<CustomerStoreRelationship>>(
      `/api/v1/customers/${customerId}/store-relationships`,
      { params: { size: 100 } },
    );
  },

  updateStoreRelationshipNotes(
    customerId: string,
    storeId: string,
    payload: { localNotes?: string | null; creditLimitOverride?: number | null },
  ) {
    return http.patch<ApiResponse<CustomerStoreRelationship>>(
      `/api/v1/customers/${customerId}/store-relationships/${storeId}/notes`,
      payload,
    );
  },
};
