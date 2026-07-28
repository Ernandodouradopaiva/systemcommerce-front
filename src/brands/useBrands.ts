import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { brandsApi } from '@/brands/brandsApi';
import type { BrandListParams, BrandPayload } from '@/brands/types';

export const brandKeys = {
  all: ['brands'] as const,
  lists: () => [...brandKeys.all, 'list'] as const,
  list: (params: BrandListParams) => [...brandKeys.lists(), params] as const,
  detail: (id: string) => [...brandKeys.all, 'detail', id] as const,
};

export function useBrandsQuery(params: BrandListParams) {
  return useQuery({
    queryKey: brandKeys.list(params),
    queryFn: async () => {
      const response = await brandsApi.list(params);
      return response.data;
    },
  });
}

export function useCreateBrandMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: BrandPayload) => brandsApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
  });
}

export function useUpdateBrandMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: BrandPayload }) =>
      brandsApi.update(id, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
  });
}

export function useActivateBrandMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandsApi.activate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
  });
}

export function useInactivateBrandMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandsApi.inactivate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
  });
}
