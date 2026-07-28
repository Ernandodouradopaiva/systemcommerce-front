import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  supplierAddressesApi,
  supplierBankAccountsApi,
  supplierCommercialConditionApi,
  supplierContactsApi,
  supplierDocumentsApi,
  supplierProductsApi,
  supplierStoreConditionsApi,
} from '@/suppliers/supplierResourcesApi';
import type {
  SupplierAddressPayload,
  SupplierBankAccountPayload,
  SupplierCommercialConditionPayload,
  SupplierContactPayload,
  SupplierDocumentPayload,
  SupplierProductLinkPayload,
  SupplierStoreConditionPayload,
} from '@/suppliers/types';

const keys = {
  addresses: (supplierId: string) => ['suppliers', supplierId, 'addresses'] as const,
  contacts: (supplierId: string) => ['suppliers', supplierId, 'contacts'] as const,
  bankAccounts: (supplierId: string) => ['suppliers', supplierId, 'bank-accounts'] as const,
  commercialCondition: (supplierId: string) => ['suppliers', supplierId, 'commercial-conditions'] as const,
  storeConditions: (supplierId: string) => ['suppliers', supplierId, 'store-conditions'] as const,
  products: (supplierId: string) => ['suppliers', supplierId, 'products'] as const,
  documents: (supplierId: string) => ['suppliers', supplierId, 'documents'] as const,
};

export function useSupplierAddressesQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.addresses(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierAddressesApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierAddressMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierAddressPayload) => supplierAddressesApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(supplierId) }),
  });
}

export function useUpdateSupplierAddressMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ addressId, payload }: { addressId: string; payload: SupplierAddressPayload }) =>
      supplierAddressesApi.update(supplierId, addressId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(supplierId) }),
  });
}

export function useDeleteSupplierAddressMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (addressId: string) => supplierAddressesApi.delete(supplierId, addressId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.addresses(supplierId) }),
  });
}

export function useSupplierContactsQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.contacts(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierContactsApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierContactMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierContactPayload) => supplierContactsApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(supplierId) }),
  });
}

export function useUpdateSupplierContactMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contactId, payload }: { contactId: string; payload: SupplierContactPayload }) =>
      supplierContactsApi.update(supplierId, contactId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(supplierId) }),
  });
}

export function useDeleteSupplierContactMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => supplierContactsApi.delete(supplierId, contactId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.contacts(supplierId) }),
  });
}

export function useSupplierBankAccountsQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.bankAccounts(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierBankAccountsApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierBankAccountMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierBankAccountPayload) => supplierBankAccountsApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.bankAccounts(supplierId) }),
  });
}

export function useUpdateSupplierBankAccountMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accountId, payload }: { accountId: string; payload: SupplierBankAccountPayload }) =>
      supplierBankAccountsApi.update(supplierId, accountId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.bankAccounts(supplierId) }),
  });
}

export function useDeleteSupplierBankAccountMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => supplierBankAccountsApi.delete(supplierId, accountId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.bankAccounts(supplierId) }),
  });
}

export function useSupplierCommercialConditionQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.commercialCondition(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierCommercialConditionApi.get(supplierId!)).data.data,
  });
}

export function useUpsertSupplierCommercialConditionMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierCommercialConditionPayload) =>
      supplierCommercialConditionApi.upsert(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.commercialCondition(supplierId) }),
  });
}

export function useSupplierStoreConditionsQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.storeConditions(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierStoreConditionsApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierStoreConditionMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierStoreConditionPayload) => supplierStoreConditionsApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.storeConditions(supplierId) }),
  });
}

export function useUpdateSupplierStoreConditionMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conditionId, payload }: { conditionId: string; payload: SupplierStoreConditionPayload }) =>
      supplierStoreConditionsApi.update(supplierId, conditionId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.storeConditions(supplierId) }),
  });
}

export function useDeleteSupplierStoreConditionMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conditionId: string) => supplierStoreConditionsApi.delete(supplierId, conditionId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.storeConditions(supplierId) }),
  });
}

export function useSupplierProductsQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.products(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierProductsApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierProductMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierProductLinkPayload) => supplierProductsApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.products(supplierId) }),
  });
}

export function useUpdateSupplierProductMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ linkId, payload }: { linkId: string; payload: SupplierProductLinkPayload }) =>
      supplierProductsApi.update(supplierId, linkId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.products(supplierId) }),
  });
}

export function useDeleteSupplierProductMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => supplierProductsApi.delete(supplierId, linkId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.products(supplierId) }),
  });
}

export function useSupplierDocumentsQuery(supplierId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: keys.documents(supplierId ?? ''),
    enabled: Boolean(supplierId) && enabled,
    queryFn: async () => (await supplierDocumentsApi.list(supplierId!)).data.data,
  });
}

export function useCreateSupplierDocumentMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierDocumentPayload) => supplierDocumentsApi.create(supplierId, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.documents(supplierId) }),
  });
}

export function useDeleteSupplierDocumentMutation(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => supplierDocumentsApi.delete(supplierId, documentId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.documents(supplierId) }),
  });
}
