import { createIdempotencyKey, idempotencyHeaders } from '@/pos/posIdempotency';
import type { PosSale } from '@/pos/types';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type VersionBody = { expectedVersion?: number | null };

export const posSalesApi = {
  start(cashSessionId: string, sellerProfileId?: string | null, idempotencyKey?: string) {
    return http.post<ApiResponse<PosSale>>(
      '/api/v1/pos/sales',
      { cashSessionId, sellerProfileId: sellerProfileId ?? null },
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('sale-start')) },
    );
  },

  getCurrent(terminalId: string) {
    return http.get<ApiResponse<PosSale | null>>('/api/v1/pos/sales/current', {
      params: { terminalId },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<PosSale>>(`/api/v1/pos/sales/${id}`);
  },

  addByBarcode(
    saleId: string,
    payload: { barcode: string; quantity: number; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/items/by-barcode`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('barcode')) },
    );
  },

  addBySku(
    saleId: string,
    payload: { sku: string; quantity: number; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/items/by-sku`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('sku')) },
    );
  },

  addByProduct(
    saleId: string,
    payload: { productId: string; quantity: number; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/items/by-product`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('product')) },
    );
  },

  updateQuantity(
    saleId: string,
    itemId: string,
    payload: { quantity: number; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.put<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/items/${itemId}/quantity`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('qty')) },
    );
  },

  removeItem(saleId: string, itemId: string, expectedVersion?: number | null, idempotencyKey?: string) {
    return http.delete<ApiResponse<PosSale>>(`/api/v1/pos/sales/${saleId}/items/${itemId}`, {
      data: { expectedVersion } satisfies VersionBody,
      headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('remove-item')),
    });
  },

  setCustomer(
    saleId: string,
    payload: { customerId: string; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/customer`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('customer')) },
    );
  },

  clearCustomer(saleId: string, expectedVersion?: number | null, idempotencyKey?: string) {
    return http.delete<ApiResponse<PosSale>>(`/api/v1/pos/sales/${saleId}/customer`, {
      data: { expectedVersion } satisfies VersionBody,
      headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('clear-customer')),
    });
  },

  applyItemDiscount(
    saleId: string,
    itemId: string,
    payload: { discountAmount: number; expectedVersion?: number | null; authorizedById?: string | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/items/${itemId}/discount`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('item-discount')) },
    );
  },

  applyHeaderDiscount(
    saleId: string,
    payload: { discountAmount: number; expectedVersion?: number | null; authorizedById?: string | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/discount`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('header-discount')) },
    );
  },

  applySurcharge(
    saleId: string,
    payload: { surchargeAmount: number; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/surcharge`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('surcharge')) },
    );
  },

  suspend(
    saleId: string,
    payload: { reason?: string | null; expectedVersion?: number | null } = {},
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/suspend`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('suspend')) },
    );
  },

  resume(
    saleId: string,
    payload: { cashSessionId: string; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/resume`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('resume')) },
    );
  },

  discard(
    saleId: string,
    payload: { reason: string; expectedVersion?: number | null },
    idempotencyKey?: string,
  ) {
    return http.post<ApiResponse<PosSale>>(
      `/api/v1/pos/sales/${saleId}/discard`,
      payload,
      { headers: idempotencyHeaders(idempotencyKey ?? createIdempotencyKey('discard')) },
    );
  },
};
