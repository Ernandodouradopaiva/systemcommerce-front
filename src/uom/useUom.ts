import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productUnitsApi, unitConversionsApi, uomApi } from '@/uom/uomApi';
import type {
  ProductUnitPayload,
  UnitConversionPayload,
  UnitOfMeasureListParams,
  UnitOfMeasurePayload,
} from '@/uom/types';

export const uomKeys = {
  all: ['uom'] as const,
  lists: () => [...uomKeys.all, 'list'] as const,
  list: (params: UnitOfMeasureListParams) => [...uomKeys.lists(), params] as const,
};

export function useUnitsOfMeasureQuery(params: UnitOfMeasureListParams) {
  return useQuery({
    queryKey: uomKeys.list(params),
    queryFn: async () => {
      const response = await uomApi.list(params);
      return response.data;
    },
  });
}

export function useCreateUomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UnitOfMeasurePayload) => uomApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
  });
}

export function useUpdateUomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UnitOfMeasurePayload }) =>
      uomApi.update(id, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
  });
}

export function useActivateUomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => uomApi.activate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
  });
}

export function useInactivateUomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => uomApi.inactivate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: uomKeys.lists() }),
  });
}

export const unitConversionKeys = {
  all: ['unit-conversions'] as const,
  lists: () => [...unitConversionKeys.all, 'list'] as const,
};

export function useUnitConversionsQuery() {
  return useQuery({
    queryKey: unitConversionKeys.lists(),
    queryFn: async () => {
      const response = await unitConversionsApi.list();
      return response.data;
    },
  });
}

export function useCreateUnitConversionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UnitConversionPayload) =>
      unitConversionsApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: unitConversionKeys.lists() }),
  });
}

export function useDeleteUnitConversionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unitConversionsApi.remove(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: unitConversionKeys.lists() }),
  });
}

export function useProductUnitQuery(productId: string | undefined) {
  return useQuery({
    queryKey: ['product-units', productId],
    enabled: Boolean(productId),
    queryFn: async () => {
      const response = await productUnitsApi.get(productId!);
      return response.data.data;
    },
    retry: false,
  });
}

export function useUpsertProductUnitMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, payload }: { productId: string; payload: ProductUnitPayload }) =>
      productUnitsApi.upsert(productId, payload).then((r) => r.data.data),
    onSuccess: (_, variables) =>
      void queryClient.invalidateQueries({ queryKey: ['product-units', variables.productId] }),
  });
}
