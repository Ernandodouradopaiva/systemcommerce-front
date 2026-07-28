import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import type {
  StorageLocation,
  StorageLocationPayload,
  Warehouse,
  WarehouseAisle,
  WarehouseAislePayload,
  WarehouseListParams,
  WarehousePayload,
  WarehouseRack,
  WarehouseRackPayload,
  WarehouseShelf,
  WarehouseShelfPayload,
  WarehouseZone,
  WarehouseZonePayload,
} from '@/warehouses/types';

export const warehousesApi = {
  list(params: WarehouseListParams = {}) {
    return http.get<PageResponse<Warehouse>>('/api/v1/warehouses', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        storeId: params.storeId || undefined,
        status: params.status || undefined,
        allowsSale: params.allowsSale,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Warehouse>>(`/api/v1/warehouses/${id}`);
  },

  create(payload: WarehousePayload) {
    return http.post<ApiResponse<Warehouse>>('/api/v1/warehouses', payload);
  },

  update(id: string, payload: WarehousePayload) {
    return http.put<ApiResponse<Warehouse>>(`/api/v1/warehouses/${id}`, payload);
  },

  activate(id: string) {
    return http.patch<ApiResponse<Warehouse>>(`/api/v1/warehouses/${id}/activate`);
  },

  inactivate(id: string) {
    return http.patch<ApiResponse<Warehouse>>(`/api/v1/warehouses/${id}/inactivate`);
  },
};

export const warehouseLocationsApi = {
  listZones(warehouseId: string) {
    return http.get<ApiResponse<WarehouseZone[]>>(`/api/v1/warehouses/${warehouseId}/zones`);
  },
  createZone(warehouseId: string, payload: WarehouseZonePayload) {
    return http.post<ApiResponse<WarehouseZone>>(`/api/v1/warehouses/${warehouseId}/zones`, payload);
  },
  removeZone(zoneId: string) {
    return http.delete<void>(`/api/v1/warehouse-zones/${zoneId}`);
  },

  listAisles(zoneId: string) {
    return http.get<ApiResponse<WarehouseAisle[]>>(`/api/v1/warehouse-zones/${zoneId}/aisles`);
  },
  createAisle(zoneId: string, payload: WarehouseAislePayload) {
    return http.post<ApiResponse<WarehouseAisle>>(`/api/v1/warehouse-zones/${zoneId}/aisles`, payload);
  },
  removeAisle(aisleId: string) {
    return http.delete<void>(`/api/v1/warehouse-aisles/${aisleId}`);
  },

  listRacks(aisleId: string) {
    return http.get<ApiResponse<WarehouseRack[]>>(`/api/v1/warehouse-aisles/${aisleId}/racks`);
  },
  createRack(aisleId: string, payload: WarehouseRackPayload) {
    return http.post<ApiResponse<WarehouseRack>>(`/api/v1/warehouse-aisles/${aisleId}/racks`, payload);
  },
  removeRack(rackId: string) {
    return http.delete<void>(`/api/v1/warehouse-racks/${rackId}`);
  },

  listShelves(rackId: string) {
    return http.get<ApiResponse<WarehouseShelf[]>>(`/api/v1/warehouse-racks/${rackId}/shelves`);
  },
  createShelf(rackId: string, payload: WarehouseShelfPayload) {
    return http.post<ApiResponse<WarehouseShelf>>(`/api/v1/warehouse-racks/${rackId}/shelves`, payload);
  },
  removeShelf(shelfId: string) {
    return http.delete<void>(`/api/v1/warehouse-shelves/${shelfId}`);
  },

  listStorageLocations(warehouseId: string) {
    return http.get<ApiResponse<StorageLocation[]>>(
      `/api/v1/warehouses/${warehouseId}/storage-locations`,
    );
  },
  createStorageLocation(warehouseId: string, payload: StorageLocationPayload) {
    return http.post<ApiResponse<StorageLocation>>(
      `/api/v1/warehouses/${warehouseId}/storage-locations`,
      payload,
    );
  },
  activateStorageLocation(id: string) {
    return http.post<ApiResponse<StorageLocation>>(`/api/v1/storage-locations/${id}/activate`);
  },
  inactivateStorageLocation(id: string) {
    return http.post<ApiResponse<StorageLocation>>(`/api/v1/storage-locations/${id}/inactivate`);
  },
};
