import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/reports/reportsApi';
import type { ReportListParams, ReportType } from '@/reports/types';

export const reportKeys = {
  all: ['reports'] as const,
  list: (type: ReportType, params: ReportListParams) =>
    [...reportKeys.all, type, params] as const,
};

export function useReportQuery(type: ReportType, params: ReportListParams) {
  return useQuery({
    queryKey: reportKeys.list(type, params),
    queryFn: async () => {
      switch (type) {
        case 'sales':
          return (await reportsApi.sales(params)).data;
        case 'sales-by-customer':
          return (await reportsApi.salesByCustomer(params)).data;
        case 'sales-by-product':
          return (await reportsApi.salesByProduct(params)).data;
        case 'sales-by-seller':
          return (await reportsApi.salesBySeller(params)).data;
        case 'top-sold':
          return (await reportsApi.topSold(params)).data;
        case 'inventory-current':
          return (await reportsApi.inventoryCurrent(params)).data;
        case 'inventory-below-minimum':
          return (await reportsApi.inventoryBelowMinimum(params)).data;
        case 'inventory-movements':
          return (await reportsApi.inventoryMovements(params)).data;
        case 'payments':
          return (await reportsApi.payments(params)).data;
        case 'payments-by-method':
          return (await reportsApi.paymentsByMethod(params)).data;
        case 'customers':
          return (await reportsApi.customers(params)).data;
        default:
          throw new Error('Relatório não suportado');
      }
    },
  });
}
