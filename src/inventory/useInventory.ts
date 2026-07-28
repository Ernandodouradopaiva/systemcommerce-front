import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inventoryApi } from '@/inventory/inventoryApi';

import type {

  InventoryAdjustmentPayload,

  InventoryEntryPayload,

  InventoryListParams,

  InventoryMovementListParams,

} from '@/inventory/types';



export const inventoryKeys = {
  all: ['inventory'] as const,
  lists: () => [...inventoryKeys.all, 'list'] as const,
  list: (storeId: string | null | undefined, params: InventoryListParams) =>
    [...inventoryKeys.lists(), storeId ?? 'consolidated', params] as const,
  belowMinimum: (storeId: string | null | undefined, params: { page?: number; size?: number }) =>
    [...inventoryKeys.all, 'below-minimum', storeId ?? 'consolidated', params] as const,
  balances: () => [...inventoryKeys.all, 'balance'] as const,
  balance: (storeId: string | null | undefined, productId: string, warehouseId?: string) =>
    [...inventoryKeys.balances(), storeId ?? 'consolidated', productId, warehouseId ?? 'default'] as const,
  consolidated: (storeId: string | null | undefined, productId: string) =>
    [...inventoryKeys.all, 'consolidated', storeId ?? 'all', productId] as const,
  availability: (storeId: string | null | undefined, productId: string, warehouseId?: string) =>
    [...inventoryKeys.all, 'availability', storeId ?? 'consolidated', productId, warehouseId ?? 'default'] as const,
  movements: () => [...inventoryKeys.all, 'movements'] as const,
  movementList: (storeId: string | null | undefined, params: InventoryMovementListParams) =>
    [...inventoryKeys.movements(), storeId ?? params.storeId ?? 'consolidated', params] as const,
  reasons: () => [...inventoryKeys.all, 'reasons'] as const,
};



export function useInventoryQuery(storeId: string | null | undefined, params: InventoryListParams) {

  return useQuery({

    queryKey: inventoryKeys.list(storeId, params),

    enabled: Boolean(storeId),

    queryFn: async () => {

      const response = params.warehouseId
        ? await inventoryApi.list({ ...params, storeId: storeId! })
        : await inventoryApi.listByStore(storeId!, params);

      return response.data;

    },

  });

}



export function useInventoryBelowMinimumQuery(

  storeId: string | null | undefined,

  params: { page: number; size: number },

) {

  return useQuery({

    queryKey: inventoryKeys.belowMinimum(storeId, params),

    queryFn: async () => {

      const response = await inventoryApi.listBelowMinimum({ ...params, storeId: storeId ?? undefined });

      return response.data;

    },

  });

}



export function useInventoryBalanceQuery(
  storeId: string | null | undefined,
  productId: string | undefined,
  warehouseId?: string,
) {
  return useQuery({
    queryKey: inventoryKeys.balance(storeId, productId ?? '', warehouseId),
    enabled: Boolean(productId),
    queryFn: async () => {
      const response = await inventoryApi.getBalance(productId!, warehouseId);
      return response.data.data;
    },
  });
}

export function useInventoryConsolidatedQuery(
  storeId: string | null | undefined,
  productId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: inventoryKeys.consolidated(storeId, productId ?? ''),
    enabled: Boolean(productId) && enabled,
    queryFn: async () => {
      const response = await inventoryApi.getConsolidated(productId!);
      return response.data.data;
    },
  });
}

export function useInventoryAvailabilityQuery(
  storeId: string | null | undefined,
  productId: string | undefined,
  warehouseId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: inventoryKeys.availability(storeId, productId ?? '', warehouseId),
    enabled: Boolean(productId) && Boolean(warehouseId) && enabled,
    queryFn: async () => {
      const response = await inventoryApi.checkAvailability(productId!, warehouseId);
      return response.data.data;
    },
  });
}

export function useInventoryMovementsQuery(
  storeId: string | null | undefined,
  params: InventoryMovementListParams,
) {
  return useQuery({
    queryKey: inventoryKeys.movementList(storeId, params),
    queryFn: async () => {
      const response = await inventoryApi.listMovements({
        ...params,
        storeId: params.storeId ?? storeId ?? undefined,
      });
      return response.data;
    },
  });
}



export function useAdjustmentReasonsQuery(enabled = true) {

  return useQuery({

    queryKey: inventoryKeys.reasons(),

    enabled,

    queryFn: async () => {

      const response = await inventoryApi.listAdjustmentReasons();

      return response.data.data;

    },

  });

}



function invalidateInventory(queryClient: ReturnType<typeof useQueryClient>) {

  void queryClient.invalidateQueries({ queryKey: inventoryKeys.all });

}



export function useRegisterEntryMutation() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: InventoryEntryPayload) =>

      inventoryApi.registerEntry(payload).then((r) => r.data.data),

    onSuccess: () => invalidateInventory(queryClient),

  });

}



export function useRegisterAdjustmentMutation() {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: (payload: InventoryAdjustmentPayload) =>

      inventoryApi.registerAdjustment(payload).then((r) => r.data.data),

    onSuccess: () => invalidateInventory(queryClient),

  });

}


