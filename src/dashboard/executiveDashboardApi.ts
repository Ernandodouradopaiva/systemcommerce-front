import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type ExecutivePerspective =
  | 'ORGANIZATION'
  | 'STORE_GROUP'
  | 'STORE'
  | 'WAREHOUSE'
  | 'CHANNEL'
  | 'PERIOD';

export type ExecutiveDashboardParams = {
  perspective?: ExecutivePerspective;
  organizationId?: string;
  storeGroupId?: string;
  storeId?: string;
  warehouseId?: string;
  channelCode?: string;
  from?: string;
  to?: string;
  timezone?: string;
};

export type ExecutiveDashboardSummary = {
  generatedAt: string;
  timezone: string;
  perspective: ExecutivePerspective;
  periodFrom: string;
  periodTo: string;
  sales: {
    revenue: number;
    orderCount: number;
    averageTicket: number;
    marginAmount: number;
    marginPercent: number;
    costAmount: number;
    salesOrderCount: number;
  };
  financial: {
    receiptsConfirmed: number;
    receiptCount: number;
    paymentsOut: number;
  };
  inventory: {
    stockValue: number;
    onHandUnits: number;
    availableUnits: number;
    belowMinimumCount: number;
    stockoutCount: number;
    turnoverRatio: number;
    coverageDays: number;
    lossAmount: number;
  };
  purchases: {
    purchaseAmount: number;
    purchaseOrderCount: number;
    openPurchaseOrderCount: number;
    receiptAmount: number;
  };
  cash: {
    openSessionsCount: number;
    cashDifferenceTotal: number;
  };
  people: {
    newCustomers: number;
    quoteConversionRate: number;
    quotesTotal: number;
    quotesConverted: number;
    sellerTargetAchievementPercent: number;
  };
  channels: {
    channelOrdersReceived: number;
    channelOrdersConverted: number;
    channelRevenue: number;
  };
  revenueSeries: { label: string; amount: number; count: number }[];
};

export const executiveDashboardApi = {
  summary(params: ExecutiveDashboardParams = {}) {
    return http.get<ApiResponse<ExecutiveDashboardSummary>>('/api/v1/dashboard/executive', {
      params,
    });
  },
  exportCsv(params: ExecutiveDashboardParams = {}) {
    return http.get<Blob>('/api/v1/dashboard/executive/export.csv', {
      params,
      responseType: 'blob',
    });
  },
};
