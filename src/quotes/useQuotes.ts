import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { quotesApi } from '@/quotes/quotesApi';
import type {
  QuoteAcceptancePayload,
  QuoteConversionPayload,
  QuoteCreatePayload,
  QuoteListParams,
  QuoteUpdatePayload,
} from '@/quotes/types';

export const quoteKeys = {
  all: ['quotes'] as const,
  lists: () => [...quoteKeys.all, 'list'] as const,
  list: (params: QuoteListParams) => [...quoteKeys.lists(), params] as const,
  details: () => [...quoteKeys.all, 'detail'] as const,
  detail: (id: string) => [...quoteKeys.details(), id] as const,
  revisions: (id: string) => [...quoteKeys.all, 'revisions', id] as const,
  acceptances: (id: string) => [...quoteKeys.all, 'acceptances', id] as const,
  dashboard: (storeId?: string) => [...quoteKeys.all, 'dashboard', storeId ?? ''] as const,
};

export function useQuotesQuery(params: QuoteListParams) {
  return useQuery({
    queryKey: quoteKeys.list(params),
    queryFn: async () => {
      const response = await quotesApi.list(params);
      return response.data;
    },
  });
}

export function useQuoteQuery(id: string | undefined) {
  return useQuery({
    queryKey: quoteKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await quotesApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useQuoteRevisionsQuery(id: string | undefined) {
  return useQuery({
    queryKey: quoteKeys.revisions(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await quotesApi.revisions(id!);
      return response.data.data;
    },
  });
}

export function useQuoteAcceptancesQuery(id: string | undefined) {
  return useQuery({
    queryKey: quoteKeys.acceptances(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await quotesApi.acceptances(id!);
      return response.data.data;
    },
  });
}

export function useQuoteConversionDashboardQuery(storeId?: string) {
  return useQuery({
    queryKey: quoteKeys.dashboard(storeId),
    queryFn: async () => {
      const response = await quotesApi.conversionDashboard(storeId);
      return response.data.data;
    },
  });
}

function invalidateQuote(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  void queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: quoteKeys.all });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
  }
}

export function useCreateQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: QuoteCreatePayload) => quotesApi.create(payload).then((r) => r.data.data),
    onSuccess: () => invalidateQuote(queryClient),
  });
}

export function useUpdateQuoteMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: QuoteUpdatePayload) =>
      quotesApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, id);
      queryClient.setQueryData(quoteKeys.detail(id), quote);
    },
  });
}

export function useCancelQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      quotesApi.cancel(id, notes).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useDuplicateQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.duplicate(id).then((r) => r.data.data),
    onSuccess: () => invalidateQuote(queryClient),
  });
}

export function useConvertQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: QuoteConversionPayload }) =>
      quotesApi.convert(id, payload).then((r) => r.data.data),
    onSuccess: (_order, { id }) => {
      invalidateQuote(queryClient, id);
      void queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useApproveQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.approve(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useRejectQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      quotesApi.reject(id, notes).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useSendQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.send(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useMarkUnderReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.markUnderReview(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useMarkViewedMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.markViewed(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useMarkNegotiatingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.markNegotiating(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useExpireQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.expire(id).then((r) => r.data.data),
    onSuccess: (quote) => {
      invalidateQuote(queryClient, quote.id);
      queryClient.setQueryData(quoteKeys.detail(quote.id), quote);
    },
  });
}

export function useRegisterAcceptanceMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: QuoteAcceptancePayload) =>
      quotesApi.registerAcceptance(id, payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: quoteKeys.acceptances(id) });
    },
  });
}
