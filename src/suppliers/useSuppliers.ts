import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { suppliersApi } from '@/suppliers/suppliersApi';
import type { SupplierListParams, SupplierPayload } from '@/suppliers/types';

export const supplierKeys = {
  all: ['suppliers'] as const,
  lists: () => [...supplierKeys.all, 'list'] as const,
  list: (params: SupplierListParams) => [...supplierKeys.lists(), params] as const,
  details: () => [...supplierKeys.all, 'detail'] as const,
  detail: (id: string) => [...supplierKeys.details(), id] as const,
};

export function useSuppliersQuery(params: SupplierListParams) {
  return useQuery({
    queryKey: supplierKeys.list(params),
    queryFn: async () => {
      const response = await suppliersApi.list(params);
      return response.data;
    },
  });
}

export function useSupplierQuery(id: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await suppliersApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useCreateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierPayload) => suppliersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
    },
  });
}

export function useUpdateSupplierMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierPayload) =>
      suppliersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (supplier) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.setQueryData(supplierKeys.detail(id), supplier);
    },
  });
}

export function useActivateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suppliersApi.activate(id).then((r) => r.data.data),
    onSuccess: (supplier) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.setQueryData(supplierKeys.detail(supplier.id), supplier);
    },
  });
}

export function useInactivateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suppliersApi.inactivate(id).then((r) => r.data.data),
    onSuccess: (supplier) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.setQueryData(supplierKeys.detail(supplier.id), supplier);
    },
  });
}

export function useBlockSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      suppliersApi.block(id, reason).then((r) => r.data.data),
    onSuccess: (supplier) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.setQueryData(supplierKeys.detail(supplier.id), supplier);
      void queryClient.invalidateQueries({ queryKey: [...supplierKeys.detail(supplier.id), 'status-history'] });
    },
  });
}

export function useUnblockSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suppliersApi.unblock(id).then((r) => r.data.data),
    onSuccess: (supplier) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.setQueryData(supplierKeys.detail(supplier.id), supplier);
      void queryClient.invalidateQueries({ queryKey: [...supplierKeys.detail(supplier.id), 'status-history'] });
    },
  });
}

export function useSupplierStatusHistoryQuery(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: [...supplierKeys.detail(id ?? ''), 'status-history'],
    enabled: Boolean(id) && enabled,
    queryFn: async () => {
      const response = await suppliersApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

export function useDeleteSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suppliersApi.delete(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.removeQueries({ queryKey: supplierKeys.detail(id) });
    },
  });
}
