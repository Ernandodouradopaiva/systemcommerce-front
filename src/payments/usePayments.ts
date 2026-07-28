import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentsApi } from '@/payments/paymentsApi';
import type { PaymentCancelPayload, PaymentCreatePayload } from '@/payments/types';
import { saleKeys } from '@/sales/useSales';

export const paymentKeys = {
  all: ['payments'] as const,
  bySale: (saleId: string) => [...paymentKeys.all, 'by-sale', saleId] as const,
  balance: (saleId: string) => [...paymentKeys.all, 'balance', saleId] as const,
  summary: (saleId: string) => [...paymentKeys.all, 'summary', saleId] as const,
  change: (saleId: string, tendered: number) =>
    [...paymentKeys.all, 'change', saleId, tendered] as const,
  detail: (id: string) => [...paymentKeys.all, 'detail', id] as const,
};

function invalidateSalePayments(queryClient: ReturnType<typeof useQueryClient>, saleId: string) {
  void queryClient.invalidateQueries({ queryKey: paymentKeys.bySale(saleId) });
  void queryClient.invalidateQueries({ queryKey: paymentKeys.balance(saleId) });
  void queryClient.invalidateQueries({ queryKey: paymentKeys.summary(saleId) });
  void queryClient.invalidateQueries({ queryKey: saleKeys.detail(saleId) });
  void queryClient.invalidateQueries({ queryKey: saleKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: saleKeys.history(saleId) });
}

export function useSalePaymentBalanceQuery(saleId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.balance(saleId ?? ''),
    enabled: Boolean(saleId) && enabled,
    queryFn: async () => {
      const response = await paymentsApi.balance(saleId!);
      return response.data.data;
    },
  });
}

export function useSaleFinancialSummaryQuery(saleId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.summary(saleId ?? ''),
    enabled: Boolean(saleId) && enabled,
    queryFn: async () => {
      const response = await paymentsApi.summary(saleId!);
      return response.data.data;
    },
  });
}

export function useSaleChangeQuery(
  saleId: string | undefined,
  tenderedAmount: number | null,
  enabled = true,
) {
  return useQuery({
    queryKey: paymentKeys.change(saleId ?? '', tenderedAmount ?? 0),
    enabled: Boolean(saleId) && enabled && tenderedAmount != null && tenderedAmount > 0,
    queryFn: async () => {
      const response = await paymentsApi.change(saleId!, tenderedAmount!);
      return response.data.data;
    },
  });
}

export function useRegisterPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PaymentCreatePayload) =>
      paymentsApi.register(payload).then((r) => r.data.data),
    onSuccess: (payment) => {
      invalidateSalePayments(queryClient, payment.saleId);
    },
  });
}

export function useConfirmPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => paymentsApi.confirm(id).then((r) => r.data.data),
    onSuccess: (payment) => {
      invalidateSalePayments(queryClient, payment.saleId);
    },
  });
}

export function useCancelPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PaymentCancelPayload }) =>
      paymentsApi.cancel(id, payload).then((r) => r.data.data),
    onSuccess: (payment) => {
      invalidateSalePayments(queryClient, payment.saleId);
    },
  });
}
