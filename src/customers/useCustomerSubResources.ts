import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '@/customers/customersApi';
import type {
  CustomerAddressPayload,
  CustomerCommercialConditionPayload,
  CustomerConsentPayload,
  CustomerContactPayload,
} from '@/customers/types';

const keys = {
  addresses: (customerId: string) => ['customers', customerId, 'addresses'] as const,
  contacts: (customerId: string) => ['customers', customerId, 'contacts'] as const,
  commercialCondition: (customerId: string) => ['customers', customerId, 'commercial-condition'] as const,
  consents: (customerId: string) => ['customers', customerId, 'consents'] as const,
  storeRelationships: (customerId: string) => ['customers', customerId, 'store-relationships'] as const,
};

export function useCustomerAddressesQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.addresses(customerId ?? ''),
    enabled: Boolean(customerId),
    queryFn: async () => (await customersApi.listAddresses(customerId!)).data.data,
  });
}

export function useCreateCustomerAddressMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerAddressPayload) => customersApi.createAddress(customerId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(customerId) }),
  });
}

export function useUpdateCustomerAddressMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ addressId, payload }: { addressId: string; payload: CustomerAddressPayload }) =>
      customersApi.updateAddress(customerId, addressId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(customerId) }),
  });
}

export function useDeleteCustomerAddressMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (addressId: string) => customersApi.deleteAddress(customerId, addressId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(customerId) }),
  });
}

export function useCustomerContactsQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.contacts(customerId ?? ''),
    enabled: Boolean(customerId),
    queryFn: async () => (await customersApi.listContacts(customerId!)).data.data,
  });
}

export function useCreateCustomerContactMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerContactPayload) => customersApi.createContact(customerId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(customerId) }),
  });
}

export function useUpdateCustomerContactMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contactId, payload }: { contactId: string; payload: CustomerContactPayload }) =>
      customersApi.updateContact(customerId, contactId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(customerId) }),
  });
}

export function useDeleteCustomerContactMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => customersApi.deleteContact(customerId, contactId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(customerId) }),
  });
}

export function useCustomerCommercialConditionQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.commercialCondition(customerId ?? ''),
    enabled: Boolean(customerId),
    queryFn: async () => (await customersApi.getCommercialCondition(customerId!)).data.data,
  });
}

export function useUpsertCustomerCommercialConditionMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerCommercialConditionPayload) =>
      customersApi.upsertCommercialCondition(customerId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.commercialCondition(customerId) }),
  });
}

export function useCustomerConsentsQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.consents(customerId ?? ''),
    enabled: Boolean(customerId),
    queryFn: async () => (await customersApi.listConsents(customerId!)).data.data,
  });
}

export function useCreateCustomerConsentMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerConsentPayload) => customersApi.createConsent(customerId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.consents(customerId) }),
  });
}

export function useRevokeCustomerConsentMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (consentId: string) => customersApi.revokeConsent(customerId, consentId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.consents(customerId) }),
  });
}

export function useCustomerStoreRelationshipsQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.storeRelationships(customerId ?? ''),
    enabled: Boolean(customerId),
    queryFn: async () => (await customersApi.listStoreRelationships(customerId!)).data.data,
  });
}

export function useUpdateCustomerStoreRelationshipMutation(customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      storeId,
      payload,
    }: {
      storeId: string;
      payload: { localNotes?: string | null; creditLimitOverride?: number | null };
    }) => customersApi.updateStoreRelationshipNotes(customerId, storeId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.storeRelationships(customerId) }),
  });
}
