import { http } from '@/services/http';

import type { ApiResponse, PageResponse } from '@/types/api';

import type {

  InventoryAdjustmentPayload,

  InventoryAdjustmentReason,

  InventoryAvailability,

  InventoryBalance,

  InventoryConsolidatedBalance,

  InventoryEntryPayload,

  InventoryExitPayload,

  InventoryListParams,

  InventoryMovement,

  InventoryMovementListParams,

} from '@/inventory/types';



export const inventoryApi = {

  list(params: InventoryListParams = {}) {

    return http.get<PageResponse<InventoryBalance>>('/api/v1/inventory', {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 10,

        productId: params.productId || undefined,

        storeId: params.storeId || undefined,

        warehouseId: params.warehouseId || undefined,

        search: params.search || undefined,

        belowMinimum: params.belowMinimum === true ? true : undefined,

      },

    });

  },



  listByStore(storeId: string, params: Omit<InventoryListParams, 'storeId'> = {}) {

    return http.get<PageResponse<InventoryBalance>>(`/api/v1/inventory/by-store/${storeId}`, {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 10,

        productId: params.productId || undefined,

        belowMinimum: params.belowMinimum === true ? true : undefined,

      },

    });

  },



  listBelowMinimum(params: { page?: number; size?: number; storeId?: string } = {}) {

    return http.get<PageResponse<InventoryBalance>>('/api/v1/inventory/below-minimum', {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 10,

        storeId: params.storeId || undefined,

      },

    });

  },



  getBalance(productId: string, warehouseId?: string) {

    return http.get<ApiResponse<InventoryBalance>>(`/api/v1/inventory/products/${productId}`, {

      params: warehouseId ? { warehouseId } : undefined,

    });

  },



  getConsolidated(productId: string) {

    return http.get<ApiResponse<InventoryConsolidatedBalance>>(

      `/api/v1/inventory/products/${productId}/consolidated`,

    );

  },



  checkAvailability(productId: string, warehouseId?: string) {

    return http.get<ApiResponse<InventoryAvailability>>('/api/v1/inventory/availability', {

      params: {

        productId,

        warehouseId: warehouseId || undefined,

      },

    });

  },



  listMovements(params: InventoryMovementListParams = {}) {

    return http.get<PageResponse<InventoryMovement>>('/api/v1/inventory/movements', {

      params: {

        page: params.page ?? 0,

        size: params.size ?? 10,

        productId: params.productId || undefined,

        storeId: params.storeId || undefined,

        warehouseId: params.warehouseId || undefined,

        type: params.type || undefined,

        from: params.from || undefined,

        to: params.to || undefined,

      },

    });

  },



  listAdjustmentReasons() {

    return http.get<ApiResponse<InventoryAdjustmentReason[]>>('/api/v1/inventory/adjustment-reasons');

  },



  registerEntry(payload: InventoryEntryPayload) {

    return http.post<ApiResponse<InventoryMovement>>('/api/v1/inventory/entries', payload);

  },



  registerExit(payload: InventoryExitPayload) {

    return http.post<ApiResponse<InventoryMovement>>('/api/v1/inventory/exits', payload);

  },



  registerAdjustment(payload: InventoryAdjustmentPayload) {

    return http.post<ApiResponse<InventoryMovement>>('/api/v1/inventory/adjustments', payload);

  },

};


