import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchaseOrderKeys } from '@/purchaseOrders/usePurchaseOrders';
import { purchaseReceiptsApi } from '@/purchaseReceipts/purchaseReceiptsApi';
import type {
  GoodsReceiptCreatePayload,
  GoodsReceiptInspectionPayload,
  PurchaseReceipt,
  PurchaseReceiptCreatePayload,
  PurchaseReceiptListParams,
} from '@/purchaseReceipts/types';

export const purchaseReceiptKeys = {
  all: ['purchase-receipts'] as const,
  lists: () => [...purchaseReceiptKeys.all, 'list'] as const,
  list: (params: PurchaseReceiptListParams) => [...purchaseReceiptKeys.lists(), params] as const,
  details: () => [...purchaseReceiptKeys.all, 'detail'] as const,
  detail: (id: string) => [...purchaseReceiptKeys.details(), id] as const,
  statusHistory: (id: string) => [...purchaseReceiptKeys.detail(id), 'status-history'] as const,
};

export function usePurchaseReceiptsQuery(params: PurchaseReceiptListParams) {
  return useQuery({
    queryKey: purchaseReceiptKeys.list(params),
    queryFn: async () => {
      const response = await purchaseReceiptsApi.list(params);
      return response.data;
    },
  });
}

export function usePurchaseReceiptQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseReceiptKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseReceiptsApi.getById(id!);
      return response.data.data;
    },
  });
}

export function usePurchaseReceiptStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseReceiptKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseReceiptsApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

function invalidateReceipt(
  queryClient: ReturnType<typeof useQueryClient>,
  receipt: PurchaseReceipt,
) {
  void queryClient.invalidateQueries({ queryKey: purchaseReceiptKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: purchaseReceiptKeys.detail(receipt.id) });
  void queryClient.invalidateQueries({ queryKey: purchaseReceiptKeys.statusHistory(receipt.id) });
  void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.detail(receipt.purchaseOrderId) });
  void queryClient.invalidateQueries({
    queryKey: purchaseOrderKeys.statusHistory(receipt.purchaseOrderId),
  });
  void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.lists() });
}

export function useCreateDraftPurchaseReceiptMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GoodsReceiptCreatePayload) =>
      purchaseReceiptsApi.createDraft(payload).then((r) => r.data.data),
    onSuccess: (receipt) => invalidateReceipt(queryClient, receipt),
  });
}

/** Atalho legado: cria + aceita + posta em estoque em uma única chamada. */
export function useCreateAndConfirmPurchaseReceiptMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseReceiptCreatePayload) =>
      purchaseReceiptsApi.createAndConfirm(payload).then((r) => r.data.data),
    onSuccess: (receipt) => invalidateReceipt(queryClient, receipt),
  });
}

function useReceiptWorkflowMutation<TArgs extends { id: string }>(
  action: (args: TArgs) => Promise<PurchaseReceipt>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (receipt) => {
      invalidateReceipt(queryClient, receipt);
      queryClient.setQueryData(purchaseReceiptKeys.detail(receipt.id), receipt);
    },
  });
}

export function useInspectPurchaseReceiptMutation() {
  return useReceiptWorkflowMutation(({ id, payload }: { id: string; payload: GoodsReceiptInspectionPayload }) =>
    purchaseReceiptsApi.inspect(id, payload).then((r) => r.data.data),
  );
}

export function useAcceptPurchaseReceiptMutation() {
  return useReceiptWorkflowMutation(({ id }: { id: string }) =>
    purchaseReceiptsApi.accept(id).then((r) => r.data.data),
  );
}

export function usePostPurchaseReceiptToInventoryMutation() {
  return useReceiptWorkflowMutation(
    ({ id, idempotencyKey }: { id: string; idempotencyKey: string }) =>
      purchaseReceiptsApi.postToInventory(id, idempotencyKey).then((r) => r.data.data),
  );
}

export function useRejectPurchaseReceiptMutation() {
  return useReceiptWorkflowMutation(({ id, reason }: { id: string; reason: string }) =>
    purchaseReceiptsApi.reject(id, reason).then((r) => r.data.data),
  );
}

export function useCancelPurchaseReceiptMutation() {
  return useReceiptWorkflowMutation(({ id, reason }: { id: string; reason?: string }) =>
    purchaseReceiptsApi.cancel(id, reason).then((r) => r.data.data),
  );
}
