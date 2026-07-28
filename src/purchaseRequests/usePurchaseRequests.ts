import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchaseRequestsApi } from '@/purchaseRequests/purchaseRequestsApi';
import type {
  PurchaseRequest,
  PurchaseRequestConvertPayload,
  PurchaseRequestCreatePayload,
  PurchaseRequestListParams,
  PurchaseRequestPartialApprovalPayload,
  PurchaseRequestUpdatePayload,
} from '@/purchaseRequests/types';

export const purchaseRequestKeys = {
  all: ['purchase-requests'] as const,
  lists: () => [...purchaseRequestKeys.all, 'list'] as const,
  list: (params: PurchaseRequestListParams) => [...purchaseRequestKeys.lists(), params] as const,
  details: () => [...purchaseRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...purchaseRequestKeys.details(), id] as const,
  statusHistory: (id: string) => [...purchaseRequestKeys.detail(id), 'status-history'] as const,
};

export function usePurchaseRequestsQuery(params: PurchaseRequestListParams) {
  return useQuery({
    queryKey: purchaseRequestKeys.list(params),
    queryFn: async () => {
      const response = await purchaseRequestsApi.list(params);
      return response.data;
    },
  });
}

export function usePurchaseRequestQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseRequestKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseRequestsApi.getById(id!);
      return response.data.data;
    },
  });
}

export function usePurchaseRequestStatusHistoryQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchaseRequestKeys.statusHistory(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await purchaseRequestsApi.statusHistory(id!);
      return response.data.data;
    },
  });
}

function invalidateRequest(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: purchaseRequestKeys.lists() });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: purchaseRequestKeys.detail(id) });
    void queryClient.invalidateQueries({ queryKey: purchaseRequestKeys.statusHistory(id) });
  }
}

export function useCreatePurchaseRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseRequestCreatePayload) =>
      purchaseRequestsApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateRequest(queryClient),
  });
}

export function useUpdatePurchaseRequestMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PurchaseRequestUpdatePayload) =>
      purchaseRequestsApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (request) => {
      invalidateRequest(queryClient, id);
      queryClient.setQueryData(purchaseRequestKeys.detail(id), request);
    },
  });
}

function useRequestWorkflowMutation(action: (id: string) => Promise<PurchaseRequest>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (request) => {
      invalidateRequest(queryClient, request.id);
      queryClient.setQueryData(purchaseRequestKeys.detail(request.id), request);
    },
  });
}

export function useSubmitPurchaseRequestMutation() {
  return useRequestWorkflowMutation((id) =>
    purchaseRequestsApi.submit(id).then((r) => r.data.data),
  );
}

export function useAnalyzePurchaseRequestMutation() {
  return useRequestWorkflowMutation((id) =>
    purchaseRequestsApi.analyze(id).then((r) => r.data.data),
  );
}

export function useApprovePurchaseRequestMutation() {
  return useRequestWorkflowMutation((id) =>
    purchaseRequestsApi.approve(id).then((r) => r.data.data),
  );
}

export function usePartiallyApprovePurchaseRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PurchaseRequestPartialApprovalPayload }) =>
      purchaseRequestsApi.partiallyApprove(id, payload).then((r) => r.data.data),
    onSuccess: (request) => {
      invalidateRequest(queryClient, request.id);
      queryClient.setQueryData(purchaseRequestKeys.detail(request.id), request);
    },
  });
}

export function useRejectPurchaseRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      purchaseRequestsApi.reject(id, reason).then((r) => r.data.data),
    onSuccess: (request) => {
      invalidateRequest(queryClient, request.id);
      queryClient.setQueryData(purchaseRequestKeys.detail(request.id), request);
    },
  });
}

export function useCancelPurchaseRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      purchaseRequestsApi.cancel(id, reason).then((r) => r.data.data),
    onSuccess: (request) => {
      invalidateRequest(queryClient, request.id);
      queryClient.setQueryData(purchaseRequestKeys.detail(request.id), request);
    },
  });
}

export function useConvertPurchaseRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: PurchaseRequestConvertPayload }) =>
      purchaseRequestsApi.convertToQuotation(id, payload).then((r) => r.data.data),
    onSuccess: (_quotation, variables) => {
      invalidateRequest(queryClient, variables.id);
      void queryClient.invalidateQueries({ queryKey: ['purchase-quotations'] });
    },
  });
}
