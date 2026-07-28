import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchaseOrdersApi } from '@/purchaseOrders/purchaseOrdersApi';
import type {
  PurchaseOrder,
  PurchaseOrderCreatePayload,
  PurchaseOrderListParams,
  PurchaseOrderUpdatePayload,
} from '@/purchaseOrders/types';

export const purchaseOrderKeys = {
  all: ['purchase-orders'] as const,
  lists: () => [...purchaseOrderKeys.all, 'list'] as const,
  list: (params: PurchaseOrderListParams) => [...purchaseOrderKeys.lists(), params] as const,
  details: () => [...purchaseOrderKeys.all, 'detail'] as const,
  detail: (id: string) => [...purchaseOrderKeys.details(), id] as const,
  statusHistory: (id: string) => [...purchaseOrderKeys.detail(id), 'status-history'] as const,
};

export function usePurchaseOrdersQuery(params: PurchaseOrderListParams) {
  return useQuery({
    queryKey: purchaseOrderKeys.list(params),
    queryFn: async () => {
      const response = await purchaseOrdersApi.list(params);
      return response.data;
    },
  });
}

export function usePurchaseOrderQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseOrderKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseOrdersApi.getById(id!);
      return response.data.data;
    },
  });
}

export function usePurchaseOrderStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseOrderKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseOrdersApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

function invalidateOrder(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.lists() });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.detail(id) });
    void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.statusHistory(id) });
  }
}

export function useCreatePurchaseOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseOrderCreatePayload) =>
      purchaseOrdersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateOrder(queryClient),
  });
}

export function useUpdatePurchaseOrderMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseOrderUpdatePayload) =>
      purchaseOrdersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (order) => {
      invalidateOrder(queryClient, id);
      queryClient.setQueryData(purchaseOrderKeys.detail(id), order);
    },
  });
}

function useOrderWorkflowMutation(action: (id: string) => Promise<PurchaseOrder>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (order) => {
      invalidateOrder(queryClient, order.id);
      queryClient.setQueryData(purchaseOrderKeys.detail(order.id), order);
    },
  });
}

export function useSendPurchaseOrderMutation() {
  return useOrderWorkflowMutation((id) =>
    purchaseOrdersApi.send(id).then((r) => r.data.data),
  );
}

export function useApprovePurchaseOrderMutation() {
  return useOrderWorkflowMutation((id) =>
    purchaseOrdersApi.approve(id).then((r) => r.data.data),
  );
}

export function useCancelPurchaseOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      purchaseOrdersApi.cancel(id, notes).then((r) => r.data.data),
    onSuccess: (order) => {
      invalidateOrder(queryClient, order.id);
      queryClient.setQueryData(purchaseOrderKeys.detail(order.id), order);
    },
  });
}
