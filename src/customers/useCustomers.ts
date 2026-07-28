import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '@/customers/customersApi';
import type { CustomerListParams, CustomerPayload } from '@/customers/types';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: CustomerListParams) => [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
  statusHistory: (id: string) => [...customerKeys.all, 'status-history', id] as const,
};

export function useCustomersQuery(params: CustomerListParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: async () => {
      const response = await customersApi.list(params);
      return response.data;
    },
  });
}

export function useCustomerQuery(id: string | undefined) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await customersApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useCreateCustomerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerPayload) => customersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}

export function useUpdateCustomerMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerPayload) =>
      customersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(id), customer);
    },
  });
}

export function useActivateCustomerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => customersApi.activate(id).then((r) => r.data.data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
    },
  });
}

export function useInactivateCustomerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => customersApi.inactivate(id).then((r) => r.data.data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
    },
  });
}

export function useBlockCustomerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      customersApi.block(id, reason).then((r) => r.data.data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
      void queryClient.invalidateQueries({ queryKey: customerKeys.statusHistory(customer.id) });
    },
  });
}

export function useUnblockCustomerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => customersApi.unblock(id).then((r) => r.data.data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
      void queryClient.invalidateQueries({ queryKey: customerKeys.statusHistory(customer.id) });
    },
  });
}

export function useCustomerStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: customerKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await customersApi.statusHistory(id!);
      return response.data.data;
    },
  });
}
