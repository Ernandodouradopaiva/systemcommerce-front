import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { manufacturersApi } from '@/manufacturers/manufacturersApi';
import type { ManufacturerListParams, ManufacturerPayload } from '@/manufacturers/types';

export const manufacturerKeys = {
  all: ['manufacturers'] as const,
  lists: () => [...manufacturerKeys.all, 'list'] as const,
  list: (params: ManufacturerListParams) => [...manufacturerKeys.lists(), params] as const,
};

export function useManufacturersQuery(params: ManufacturerListParams) {
  return useQuery({
    queryKey: manufacturerKeys.list(params),
    queryFn: async () => {
      const response = await manufacturersApi.list(params);
      return response.data;
    },
  });
}

export function useCreateManufacturerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ManufacturerPayload) =>
      manufacturersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: manufacturerKeys.lists() }),
  });
}

export function useUpdateManufacturerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ManufacturerPayload }) =>
      manufacturersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: manufacturerKeys.lists() }),
  });
}

export function useActivateManufacturerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => manufacturersApi.activate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: manufacturerKeys.lists() }),
  });
}

export function useInactivateManufacturerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => manufacturersApi.inactivate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: manufacturerKeys.lists() }),
  });
}
