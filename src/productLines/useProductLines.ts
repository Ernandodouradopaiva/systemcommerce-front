import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productLinesApi } from '@/productLines/productLinesApi';
import type { ProductLineListParams, ProductLinePayload } from '@/productLines/types';

export const productLineKeys = {
  all: ['product-lines'] as const,
  lists: () => [...productLineKeys.all, 'list'] as const,
  list: (params: ProductLineListParams) => [...productLineKeys.lists(), params] as const,
};

export function useProductLinesQuery(params: ProductLineListParams) {
  return useQuery({
    queryKey: productLineKeys.list(params),
    queryFn: async () => {
      const response = await productLinesApi.list(params);
      return response.data;
    },
  });
}

export function useCreateProductLineMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductLinePayload) =>
      productLinesApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: productLineKeys.lists() }),
  });
}

export function useUpdateProductLineMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProductLinePayload }) =>
      productLinesApi.update(id, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: productLineKeys.lists() }),
  });
}

export function useActivateProductLineMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productLinesApi.activate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: productLineKeys.lists() }),
  });
}

export function useInactivateProductLineMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productLinesApi.inactivate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: productLineKeys.lists() }),
  });
}
