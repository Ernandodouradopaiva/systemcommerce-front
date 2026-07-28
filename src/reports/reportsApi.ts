import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';
import type {
  AggregationReportRow,
  CustomerReportRow,
  InventoryReportRow,
  PaymentReportRow,
  ReportListParams,
  SaleReportRow,
  StockMovementReportRow,
} from '@/reports/types';

function listParams(params: ReportListParams) {
  return {
    page: params.page ?? 0,
    size: params.size ?? 20,
    from: params.from || undefined,
    to: params.to || undefined,
    storeId: params.storeId || undefined,
    scope: params.scope || undefined,
  };
}

export const reportsApi = {
  sales(params: ReportListParams = {}) {
    return http.get<PageResponse<SaleReportRow>>('/api/v1/reports/sales', {
      params: { ...listParams(params), status: params.status || undefined },
    });
  },

  salesByCustomer(params: ReportListParams = {}) {
    return http.get<PageResponse<AggregationReportRow>>('/api/v1/reports/sales/by-customer', {
      params: listParams(params),
    });
  },

  salesByProduct(params: ReportListParams = {}) {
    return http.get<PageResponse<AggregationReportRow>>('/api/v1/reports/sales/by-product', {
      params: listParams(params),
    });
  },

  salesBySeller(params: ReportListParams = {}) {
    return http.get<PageResponse<AggregationReportRow>>('/api/v1/reports/sales/by-seller', {
      params: listParams(params),
    });
  },

  topSold(params: ReportListParams = {}) {
    return http.get<PageResponse<AggregationReportRow>>('/api/v1/reports/products/top-sold', {
      params: listParams(params),
    });
  },

  inventoryCurrent(params: ReportListParams = {}) {
    return http.get<PageResponse<InventoryReportRow>>('/api/v1/reports/inventory/current', {
      params: { page: params.page ?? 0, size: params.size ?? 20, storeId: params.storeId, scope: params.scope },
    });
  },

  inventoryBelowMinimum(params: ReportListParams = {}) {
    return http.get<PageResponse<InventoryReportRow>>('/api/v1/reports/inventory/below-minimum', {
      params: { page: params.page ?? 0, size: params.size ?? 20, storeId: params.storeId, scope: params.scope },
    });
  },

  inventoryMovements(params: ReportListParams = {}) {
    return http.get<PageResponse<StockMovementReportRow>>('/api/v1/reports/inventory/movements', {
      params: {
        ...listParams(params),
        type: params.type || undefined,
        productId: params.productId || undefined,
      },
    });
  },

  payments(params: ReportListParams = {}) {
    return http.get<PageResponse<PaymentReportRow>>('/api/v1/reports/payments', {
      params: {
        ...listParams(params),
        method: params.method || undefined,
        status: params.status || undefined,
      },
    });
  },

  paymentsByMethod(params: ReportListParams = {}) {
    return http.get<PageResponse<AggregationReportRow>>('/api/v1/reports/payments/by-method', {
      params: listParams(params),
    });
  },

  customers(params: ReportListParams = {}) {
    return http.get<PageResponse<CustomerReportRow>>('/api/v1/reports/customers', {
      params: listParams(params),
    });
  },
};
