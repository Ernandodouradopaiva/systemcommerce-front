import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchaseOrderKeys } from '@/purchaseOrders/usePurchaseOrders';
import { purchaseQuotationsApi } from '@/purchaseQuotations/purchaseQuotationsApi';
import type {
  GeneratePurchaseOrdersPayload,
  InviteSuppliersPayload,
  PurchaseQuotation,
  PurchaseQuotationCreatePayload,
  PurchaseQuotationListParams,
  SelectQuotationItemsPayload,
  SupplierQuotationResponsePayload,
} from '@/purchaseQuotations/types';

export const purchaseQuotationKeys = {
  all: ['purchase-quotations'] as const,
  lists: () => [...purchaseQuotationKeys.all, 'list'] as const,
  list: (params: PurchaseQuotationListParams) => [...purchaseQuotationKeys.lists(), params] as const,
  details: () => [...purchaseQuotationKeys.all, 'detail'] as const,
  detail: (id: string) => [...purchaseQuotationKeys.details(), id] as const,
  statusHistory: (id: string) => [...purchaseQuotationKeys.detail(id), 'status-history'] as const,
  comparison: (id: string) => [...purchaseQuotationKeys.detail(id), 'comparison'] as const,
};

export function usePurchaseQuotationsQuery(params: PurchaseQuotationListParams) {
  return useQuery({
    queryKey: purchaseQuotationKeys.list(params),
    queryFn: async () => {
      const response = await purchaseQuotationsApi.list(params);
      return response.data;
    },
  });
}

export function usePurchaseQuotationQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseQuotationKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseQuotationsApi.getById(id!);
      return response.data.data;
    },
  });
}

export function usePurchaseQuotationStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseQuotationKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseQuotationsApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

export function usePurchaseQuotationComparisonQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseQuotationKeys.comparison(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseQuotationsApi.comparison(id!);
      return response.data.data;
    },
  });
}

function invalidateQuotation(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: purchaseQuotationKeys.lists() });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: purchaseQuotationKeys.detail(id) });
    void queryClient.invalidateQueries({ queryKey: purchaseQuotationKeys.statusHistory(id) });
    void queryClient.invalidateQueries({ queryKey: purchaseQuotationKeys.comparison(id) });
  }
}

export function useCreatePurchaseQuotationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseQuotationCreatePayload) =>
      purchaseQuotationsApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateQuotation(queryClient),
  });
}

function useQuotationWorkflowMutation(action: (id: string) => Promise<PurchaseQuotation>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (quotation) => {
      invalidateQuotation(queryClient, quotation.id);
      queryClient.setQueryData(purchaseQuotationKeys.detail(quotation.id), quotation);
    },
  });
}

export function useInviteSuppliersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: InviteSuppliersPayload }) =>
      purchaseQuotationsApi.inviteSuppliers(id, payload).then((r) => r.data.data),
    onSuccess: (quotation) => {
      invalidateQuotation(queryClient, quotation.id);
      queryClient.setQueryData(purchaseQuotationKeys.detail(quotation.id), quotation);
    },
  });
}

export function useSendPurchaseQuotationMutation() {
  return useQuotationWorkflowMutation((id) => purchaseQuotationsApi.send(id).then((r) => r.data.data));
}

export function useRegisterSupplierResponseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      supplierId,
      payload,
    }: {
      id: string;
      supplierId: string;
      payload: SupplierQuotationResponsePayload;
    }) => purchaseQuotationsApi.registerResponse(id, supplierId, payload).then((r) => r.data.data),
    onSuccess: (quotation) => {
      invalidateQuotation(queryClient, quotation.id);
      queryClient.setQueryData(purchaseQuotationKeys.detail(quotation.id), quotation);
    },
  });
}

export function useSelectQuotationItemsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SelectQuotationItemsPayload }) =>
      purchaseQuotationsApi.selectItems(id, payload).then((r) => r.data.data),
    onSuccess: (quotation) => {
      invalidateQuotation(queryClient, quotation.id);
      queryClient.setQueryData(purchaseQuotationKeys.detail(quotation.id), quotation);
    },
  });
}

export function useGeneratePurchaseOrdersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: GeneratePurchaseOrdersPayload }) =>
      purchaseQuotationsApi.generatePurchaseOrders(id, payload).then((r) => r.data.data),
    onSuccess: (_orders, variables) => {
      invalidateQuotation(queryClient, variables.id);
      void queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.lists() });
    },
  });
}

export function useClosePurchaseQuotationMutation() {
  return useQuotationWorkflowMutation((id) => purchaseQuotationsApi.close(id).then((r) => r.data.data));
}

export function useCancelPurchaseQuotationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      purchaseQuotationsApi.cancel(id, reason).then((r) => r.data.data),
    onSuccess: (quotation) => {
      invalidateQuotation(queryClient, quotation.id);
      queryClient.setQueryData(purchaseQuotationKeys.detail(quotation.id), quotation);
    },
  });
}
