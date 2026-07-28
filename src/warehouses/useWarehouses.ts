import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { warehouseLocationsApi, warehousesApi } from '@/warehouses/warehousesApi';
import type {
  StorageLocationPayload,
  WarehouseAislePayload,
  WarehouseListParams,
  WarehousePayload,
  WarehouseRackPayload,
  WarehouseShelfPayload,
  WarehouseZonePayload,
} from '@/warehouses/types';

export const warehouseKeys = {
  all: ['warehouses'] as const,
  lists: () => [...warehouseKeys.all, 'list'] as const,
  list: (params: WarehouseListParams) => [...warehouseKeys.lists(), params] as const,
  detail: (id: string) => [...warehouseKeys.all, 'detail', id] as const,
};

export function useWarehousesQuery(params: WarehouseListParams) {
  return useQuery({
    queryKey: warehouseKeys.list(params),
    queryFn: async () => {
      const response = await warehousesApi.list(params);
      return response.data;
    },
  });
}

export function useWarehouseQuery(id: string | undefined) {
  return useQuery({
    queryKey: warehouseKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await warehousesApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useCreateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WarehousePayload) => warehousesApi.create(payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() }),
  });
}

export function useUpdateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: WarehousePayload }) =>
      warehousesApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(variables.id) });
    },
  });
}

export function useActivateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => warehousesApi.activate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() }),
  });
}

export function useInactivateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => warehousesApi.inactivate(id).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() }),
  });
}

export function useZonesQuery(warehouseId: string | undefined) {
  return useQuery({
    queryKey: ['warehouse-zones', warehouseId],
    enabled: Boolean(warehouseId),
    queryFn: async () => (await warehouseLocationsApi.listZones(warehouseId!)).data.data,
  });
}

export function useCreateZoneMutation(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WarehouseZonePayload) =>
      warehouseLocationsApi.createZone(warehouseId, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-zones', warehouseId] }),
  });
}

export function useRemoveZoneMutation(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (zoneId: string) => warehouseLocationsApi.removeZone(zoneId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-zones', warehouseId] }),
  });
}

export function useAislesQuery(zoneId: string | undefined) {
  return useQuery({
    queryKey: ['warehouse-aisles', zoneId],
    enabled: Boolean(zoneId),
    queryFn: async () => (await warehouseLocationsApi.listAisles(zoneId!)).data.data,
  });
}

export function useCreateAisleMutation(zoneId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WarehouseAislePayload) =>
      warehouseLocationsApi.createAisle(zoneId, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-aisles', zoneId] }),
  });
}

export function useRemoveAisleMutation(zoneId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (aisleId: string) => warehouseLocationsApi.removeAisle(aisleId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-aisles', zoneId] }),
  });
}

export function useRacksQuery(aisleId: string | undefined) {
  return useQuery({
    queryKey: ['warehouse-racks', aisleId],
    enabled: Boolean(aisleId),
    queryFn: async () => (await warehouseLocationsApi.listRacks(aisleId!)).data.data,
  });
}

export function useCreateRackMutation(aisleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WarehouseRackPayload) =>
      warehouseLocationsApi.createRack(aisleId, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-racks', aisleId] }),
  });
}

export function useRemoveRackMutation(aisleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rackId: string) => warehouseLocationsApi.removeRack(rackId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-racks', aisleId] }),
  });
}

export function useShelvesQuery(rackId: string | undefined) {
  return useQuery({
    queryKey: ['warehouse-shelves', rackId],
    enabled: Boolean(rackId),
    queryFn: async () => (await warehouseLocationsApi.listShelves(rackId!)).data.data,
  });
}

export function useCreateShelfMutation(rackId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WarehouseShelfPayload) =>
      warehouseLocationsApi.createShelf(rackId, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-shelves', rackId] }),
  });
}

export function useRemoveShelfMutation(rackId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (shelfId: string) => warehouseLocationsApi.removeShelf(shelfId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['warehouse-shelves', rackId] }),
  });
}

export function useStorageLocationsQuery(warehouseId: string | undefined) {
  return useQuery({
    queryKey: ['storage-locations', warehouseId],
    enabled: Boolean(warehouseId),
    queryFn: async () => (await warehouseLocationsApi.listStorageLocations(warehouseId!)).data.data,
  });
}

export function useCreateStorageLocationMutation(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: StorageLocationPayload) =>
      warehouseLocationsApi.createStorageLocation(warehouseId, payload).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['storage-locations', warehouseId] }),
  });
}

export function useToggleStorageLocationMutation(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      (active
        ? warehouseLocationsApi.inactivateStorageLocation(id)
        : warehouseLocationsApi.activateStorageLocation(id)
      ).then((r) => r.data.data),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['storage-locations', warehouseId] }),
  });
}
