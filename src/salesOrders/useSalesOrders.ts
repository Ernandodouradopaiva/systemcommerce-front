import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { salesOrdersApi } from '@/salesOrders/salesOrdersApi';
import type {
  SalesOrder,
  SalesOrderCreatePayload,
  SalesOrderListParams,
  SalesOrderUpdatePayload,
} from '@/salesOrders/types';

export const salesOrderKeys = {
  all: ['sales-orders'] as const,
  lists: () => [...salesOrderKeys.all, 'list'] as const,
  list: (params: SalesOrderListParams) => [...salesOrderKeys.lists(), params] as const,
  details: () => [...salesOrderKeys.all, 'detail'] as const,
  detail: (id: string) => [...salesOrderKeys.details(), id] as const,
  billingHistory: (id: string) => [...salesOrderKeys.detail(id), 'billing-history'] as const,
};

export function useSalesOrdersQuery(params: SalesOrderListParams) {
  return useQuery({
    queryKey: salesOrderKeys.list(params),
    queryFn: async () => {
      const response = await salesOrdersApi.list(params);
      return response.data;
    },
  });
}

export function useSalesOrderQuery(id: string | undefined) {
  return useQuery({
    queryKey: salesOrderKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await salesOrdersApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useSalesOrderBillingHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: salesOrderKeys.billingHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await salesOrdersApi.billingHistory(id!);
      return response.data.data;
    },
  });
}

function invalidateOrder(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: salesOrderKeys.lists() });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: salesOrderKeys.detail(id) });
    void queryClient.invalidateQueries({ queryKey: salesOrderKeys.billingHistory(id) });
  }
}

export function useCreateSalesOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SalesOrderCreatePayload) =>
      salesOrdersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateOrder(queryClient),
  });
}

export function useUpdateSalesOrderMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SalesOrderUpdatePayload) =>
      salesOrdersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (order) => {
      invalidateOrder(queryClient, id);
      queryClient.setQueryData(salesOrderKeys.detail(id), order);
    },
  });
}

function useOrderWorkflowMutation(action: (id: string) => Promise<SalesOrder>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (order) => {
      invalidateOrder(queryClient, order.id);
      queryClient.setQueryData(salesOrderKeys.detail(order.id), order);
    },
  });
}

export function useSubmitSalesOrderApprovalMutation() {
  return useOrderWorkflowMutation((id) =>
    salesOrdersApi.submitApproval(id).then((r) => r.data.data),
  );
}

export function useApproveSalesOrderMutation() {
  return useOrderWorkflowMutation((id) => salesOrdersApi.approve(id).then((r) => r.data.data));
}

export function useStartPickingSalesOrderMutation() {
  return useOrderWorkflowMutation((id) =>
    salesOrdersApi.startPicking(id).then((r) => r.data.data),
  );
}

export function useMarkPickedSalesOrderMutation() {
  return useOrderWorkflowMutation((id) => salesOrdersApi.markPicked(id).then((r) => r.data.data));
}

export function useInvoiceSalesOrderMutation() {
  return useOrderWorkflowMutation((id) => salesOrdersApi.invoice(id).then((r) => r.data.data));
}

export function useDeliverSalesOrderMutation() {
  return useOrderWorkflowMutation((id) => salesOrdersApi.deliver(id).then((r) => r.data.data));
}

export function useCancelSalesOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      salesOrdersApi.cancel(id, notes).then((r) => r.data.data),
    onSuccess: (order) => {
      invalidateOrder(queryClient, order.id);
      queryClient.setQueryData(salesOrderKeys.detail(order.id), order);
    },
  });
}

export function useGenerateSaleFromOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => salesOrdersApi.generateSale(id).then((r) => r.data.data),
    onSuccess: (_sale, id) => invalidateOrder(queryClient, id),
  });
}
