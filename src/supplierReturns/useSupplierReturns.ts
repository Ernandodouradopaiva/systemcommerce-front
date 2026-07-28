import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supplierReturnsApi } from '@/supplierReturns/supplierReturnsApi';
import type {
  SupplierReturn,
  SupplierReturnCreatePayload,
  SupplierReturnListParams,
  SupplierReturnUpdatePayload,
} from '@/supplierReturns/types';

export const supplierReturnKeys = {
  all: ['supplier-returns'] as const,
  lists: () => [...supplierReturnKeys.all, 'list'] as const,
  list: (params: SupplierReturnListParams) => [...supplierReturnKeys.lists(), params] as const,
  details: () => [...supplierReturnKeys.all, 'detail'] as const,
  detail: (id: string) => [...supplierReturnKeys.details(), id] as const,
  statusHistory: (id: string) => [...supplierReturnKeys.detail(id), 'status-history'] as const,
};

export function useSupplierReturnsQuery(params: SupplierReturnListParams) {
  return useQuery({
    queryKey: supplierReturnKeys.list(params),
    queryFn: async () => {
      const response = await supplierReturnsApi.list(params);
      return response.data;
    },
  });
}

export function useSupplierReturnQuery(id: string | undefined) {
  return useQuery({
    queryKey: supplierReturnKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await supplierReturnsApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useSupplierReturnStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: supplierReturnKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await supplierReturnsApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

function invalidateReturn(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: supplierReturnKeys.lists() });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: supplierReturnKeys.detail(id) });
    void queryClient.invalidateQueries({ queryKey: supplierReturnKeys.statusHistory(id) });
  }
}

export function useCreateSupplierReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierReturnCreatePayload) =>
      supplierReturnsApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateReturn(queryClient),
  });
}

export function useUpdateSupplierReturnMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SupplierReturnUpdatePayload) =>
      supplierReturnsApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (supplierReturn) => {
      invalidateReturn(queryClient, id);
      queryClient.setQueryData(supplierReturnKeys.detail(id), supplierReturn);
    },
  });
}

function useReturnWorkflowMutation(action: (id: string) => Promise<SupplierReturn>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (supplierReturn) => {
      invalidateReturn(queryClient, supplierReturn.id);
      queryClient.setQueryData(supplierReturnKeys.detail(supplierReturn.id), supplierReturn);
    },
  });
}

export function useSubmitSupplierReturnMutation() {
  return useReturnWorkflowMutation((id) => supplierReturnsApi.submit(id).then((r) => r.data.data));
}

export function useApproveSupplierReturnMutation() {
  return useReturnWorkflowMutation((id) => supplierReturnsApi.approve(id).then((r) => r.data.data));
}

export function useDispatchSupplierReturnMutation() {
  return useReturnWorkflowMutation((id) => supplierReturnsApi.dispatch(id).then((r) => r.data.data));
}

export function useCompleteSupplierReturnMutation() {
  return useReturnWorkflowMutation((id) => supplierReturnsApi.complete(id).then((r) => r.data.data));
}

export function useRejectSupplierReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      supplierReturnsApi.reject(id, reason).then((r) => r.data.data),
    onSuccess: (supplierReturn) => {
      invalidateReturn(queryClient, supplierReturn.id);
      queryClient.setQueryData(supplierReturnKeys.detail(supplierReturn.id), supplierReturn);
    },
  });
}

export function useCancelSupplierReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      supplierReturnsApi.cancel(id, reason).then((r) => r.data.data),
    onSuccess: (supplierReturn) => {
      invalidateReturn(queryClient, supplierReturn.id);
      queryClient.setQueryData(supplierReturnKeys.detail(supplierReturn.id), supplierReturn);
    },
  });
}
