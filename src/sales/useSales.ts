import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { salesApi } from '@/sales/salesApi';

import type {

  SaleCancelPayload,

  SaleCreatePayload,

  SaleCustomerPayload,

  SaleDiscountPayload,

  SaleFreightPayload,

  SaleItemPayload,

  SaleListParams,

  SaleSellerPayload,

} from '@/sales/types';



export const saleKeys = {

  all: ['sales'] as const,

  lists: () => [...saleKeys.all, 'list'] as const,

  list: (storeId: string | null | undefined, params: SaleListParams) =>

    [...saleKeys.lists(), storeId ?? 'consolidated', params] as const,

  details: () => [...saleKeys.all, 'detail'] as const,

  detail: (id: string) => [...saleKeys.details(), id] as const,

  history: (id: string) => [...saleKeys.all, 'history', id] as const,

  sellers: (storeId: string) => [...saleKeys.all, 'sellers', storeId] as const,

  warehouses: (storeId: string) => [...saleKeys.all, 'warehouses', storeId] as const,

  storeProducts: (storeId: string, search: string) =>

    [...saleKeys.all, 'store-products', storeId, search] as const,

};



function invalidateSale(queryClient: ReturnType<typeof useQueryClient>, id: string) {

  void queryClient.invalidateQueries({ queryKey: saleKeys.lists() });

  void queryClient.invalidateQueries({ queryKey: saleKeys.detail(id) });

  void queryClient.invalidateQueries({ queryKey: saleKeys.history(id) });

}



export function useSalesQuery(storeId: string | null | undefined, params: SaleListParams) {

  return useQuery({

    queryKey: saleKeys.list(storeId, params),

    queryFn: async () => {

      const response = await salesApi.list({

        ...params,

        storeId: params.consolidated ? undefined : (params.storeId ?? storeId ?? undefined),

      });

      return response.data;

    },

  });

}



export function useSaleQuery(id: string | undefined) {

  return useQuery({

    queryKey: saleKeys.detail(id ?? ''),

    enabled: Boolean(id),

    queryFn: async () => {

      const response = await salesApi.getById(id!);

      return response.data.data;

    },

  });

}



export function useSaleStatusHistoryQuery(id: string | undefined) {

  return useQuery({

    queryKey: saleKeys.history(id ?? ''),

    enabled: Boolean(id),

    queryFn: async () => {

      const response = await salesApi.statusHistory(id!);

      return response.data.data;

    },

  });

}



export function useSaleSellersQuery(storeId: string | undefined) {

  return useQuery({

    queryKey: saleKeys.sellers(storeId ?? ''),

    enabled: Boolean(storeId),

    queryFn: async () => {

      const response = await salesApi.listAuthorizedSellers(storeId!);

      return response.data.data;

    },

  });

}



export function useSaleWarehousesQuery(storeId: string | undefined) {

  return useQuery({

    queryKey: saleKeys.warehouses(storeId ?? ''),

    enabled: Boolean(storeId),

    queryFn: async () => {

      const response = await salesApi.listValidWarehouses(storeId!);

      return response.data.data;

    },

  });

}



export function useSaleStoreProductsQuery(

  storeId: string | undefined,

  search: string,

  enabled = true,

) {

  return useQuery({

    queryKey: saleKeys.storeProducts(storeId ?? '', search),

    enabled: Boolean(storeId) && enabled,

    queryFn: async () => {

      const response = await salesApi.listStoreProducts(storeId!, { search, size: 20 });

      return response.data.data;

    },

  });

}



export function useCreateSaleDraftMutation() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleCreatePayload) =>

      salesApi.createDraft(payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      void queryClient.invalidateQueries({ queryKey: saleKeys.lists() });

      queryClient.setQueryData(saleKeys.detail(sale.id), sale);

    },

  });

}



export function useSelectSaleSellerMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleSellerPayload) =>

      salesApi.selectSeller(saleId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useSetSaleCustomerMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleCustomerPayload) =>

      salesApi.setCustomer(saleId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

      void queryClient.invalidateQueries({ queryKey: saleKeys.lists() });

    },

  });

}



export function useApplySaleDiscountMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleDiscountPayload) =>

      salesApi.applyDiscount(saleId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useApplySaleFreightMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleFreightPayload) =>

      salesApi.applyFreight(saleId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useAddSaleItemMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: SaleItemPayload) =>

      salesApi.addItem(saleId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useUpdateSaleItemMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: ({ itemId, payload }: { itemId: string; payload: SaleItemPayload }) =>

      salesApi.updateItem(saleId, itemId, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useRemoveSaleItemMutation(saleId: string) {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (itemId: string) => salesApi.removeItem(saleId, itemId).then((r) => r.data.data),

    onSuccess: (sale) => {

      queryClient.setQueryData(saleKeys.detail(saleId), sale);

    },

  });

}



export function useConfirmSaleMutation() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (id: string) => salesApi.confirm(id).then((r) => r.data.data),

    onSuccess: (sale) => {

      invalidateSale(queryClient, sale.id);

      queryClient.setQueryData(saleKeys.detail(sale.id), sale);

    },

  });

}



export function useCancelSaleMutation() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: ({ id, payload }: { id: string; payload: SaleCancelPayload }) =>

      salesApi.cancel(id, payload).then((r) => r.data.data),

    onSuccess: (sale) => {

      invalidateSale(queryClient, sale.id);

      queryClient.setQueryData(saleKeys.detail(sale.id), sale);

    },

  });

}


