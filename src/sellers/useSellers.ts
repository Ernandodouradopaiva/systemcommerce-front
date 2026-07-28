import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sellersApi } from '@/sellers/sellersApi';
import type {
  SellerEnablePayload,
  SellerListParams,
  SellerStoreAuthorizePayload,
  SellerUpdatePayload,
} from '@/sellers/types';

export const sellerKeys = {
  all: ['sellers'] as const,
  lists: (storeId: string | null) => [...sellerKeys.all, storeId] as const,
  list: (storeId: string | null, params: SellerListParams) =>
    [...sellerKeys.lists(storeId), params] as const,
  byStore: (storeId: string) => [...sellerKeys.all, storeId, 'by-store'] as const,
  details: (storeId: string | null) => [...sellerKeys.all, storeId, 'detail'] as const,
  detail: (storeId: string | null, id: string) => [...sellerKeys.details(storeId), id] as const,
  allowedStores: (storeId: string | null, id: string) =>
    [...sellerKeys.detail(storeId, id), 'allowed-stores'] as const,
  storeHistory: (storeId: string | null, id: string) =>
    [...sellerKeys.detail(storeId, id), 'store-history'] as const,
  discountLimit: (storeId: string | null, id: string) =>
    [...sellerKeys.detail(storeId, id), 'discount-limit'] as const,
};

export function useSellersQuery(
  storeId: string | null,
  params: SellerListParams,
  enabled = true,
) {
  return useQuery({
    queryKey: sellerKeys.list(storeId, params),
    enabled,
    queryFn: async () => {
      const response = await sellersApi.list(params);
      return response.data;
    },
  });
}

export function useSellersByStoreQuery(storeId: string | null) {
  return useQuery({
    queryKey: sellerKeys.byStore(storeId ?? ''),
    enabled: Boolean(storeId),
    queryFn: async () => {
      const response = await sellersApi.listByStore(storeId!);
      return response.data.data;
    },
  });
}

export function useSellerQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: sellerKeys.detail(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await sellersApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useSellerAllowedStoresQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: sellerKeys.allowedStores(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await sellersApi.listAllowedStores(id!);
      return response.data.data;
    },
  });
}

export function useSellerStoreHistoryQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: sellerKeys.storeHistory(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await sellersApi.listStoreHistory(id!);
      return response.data.data;
    },
  });
}

export function useSellerDiscountLimitQuery(
  storeId: string | null,
  id: string | undefined,
  filterStoreId?: string | null,
) {
  return useQuery({
    queryKey: [...sellerKeys.discountLimit(storeId, id ?? ''), filterStoreId ?? ''],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await sellersApi.getDiscountLimit(id!, filterStoreId ?? storeId ?? undefined);
      return response.data.data;
    },
  });
}

export function useEnableSellerMutation(storeId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SellerEnablePayload) => sellersApi.enable(payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sellerKeys.lists(storeId) });
      if (storeId) {
        void queryClient.invalidateQueries({ queryKey: sellerKeys.byStore(storeId) });
      }
    },
  });
}

export function useUpdateSellerMutation(storeId: string | null, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SellerUpdatePayload) =>
      sellersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (seller) => {
      void queryClient.invalidateQueries({ queryKey: sellerKeys.lists(storeId) });
      if (storeId) {
        void queryClient.invalidateQueries({ queryKey: sellerKeys.byStore(storeId) });
      }
      queryClient.setQueryData(sellerKeys.detail(storeId, id), seller);
    },
  });
}

export function useDisableSellerMutation(storeId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sellersApi.disable(id).then((r) => r.data.data),
    onSuccess: (seller) => {
      void queryClient.invalidateQueries({ queryKey: sellerKeys.lists(storeId) });
      if (storeId) {
        void queryClient.invalidateQueries({ queryKey: sellerKeys.byStore(storeId) });
      }
      queryClient.setQueryData(sellerKeys.detail(storeId, seller.id), seller);
    },
  });
}

export function useAuthorizeSellerStoreMutation(storeId: string | null, sellerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SellerStoreAuthorizePayload) =>
      sellersApi.authorizeStore(sellerId, payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sellerKeys.allowedStores(storeId, sellerId) });
      void queryClient.invalidateQueries({ queryKey: sellerKeys.storeHistory(storeId, sellerId) });
      if (storeId) {
        void queryClient.invalidateQueries({ queryKey: sellerKeys.byStore(storeId) });
      }
    },
  });
}

export function useRevokeSellerStoreMutation(
  storeId: string | null,
  sellerId: string,
  assignmentId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => sellersApi.revokeStoreAuthorization(sellerId, assignmentId).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sellerKeys.allowedStores(storeId, sellerId) });
      void queryClient.invalidateQueries({ queryKey: sellerKeys.storeHistory(storeId, sellerId) });
      if (storeId) {
        void queryClient.invalidateQueries({ queryKey: sellerKeys.byStore(storeId) });
      }
    },
  });
}
