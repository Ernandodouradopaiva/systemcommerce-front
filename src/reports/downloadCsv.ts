import { http } from '@/services/http';
import { ApiClientError } from '@/utils/errors';
import type { ReportListParams, ReportType } from '@/reports/types';

const CSV_PATHS: Partial<Record<ReportType, string>> = {
  sales: '/api/v1/reports/sales/csv',
  'sales-by-customer': '/api/v1/reports/sales/by-customer/csv',
  'sales-by-product': '/api/v1/reports/sales/by-product/csv',
  'sales-by-seller': '/api/v1/reports/sales/by-seller/csv',
  'inventory-current': '/api/v1/reports/inventory/current/csv',
  'inventory-below-minimum': '/api/v1/reports/inventory/below-minimum/csv',
  'inventory-movements': '/api/v1/reports/inventory/movements/csv',
  payments: '/api/v1/reports/payments/csv',
  'payments-by-method': '/api/v1/reports/payments/by-method/csv',
  customers: '/api/v1/reports/customers/csv',
};

const CSV_FILENAMES: Partial<Record<ReportType, string>> = {
  sales: 'vendas.csv',
  'sales-by-customer': 'vendas-por-cliente.csv',
  'sales-by-product': 'vendas-por-produto.csv',
  'sales-by-seller': 'vendas-por-vendedor.csv',
  'inventory-current': 'estoque-atual.csv',
  'inventory-below-minimum': 'estoque-abaixo-minimo.csv',
  'inventory-movements': 'movimentacoes-estoque.csv',
  payments: 'pagamentos.csv',
  'payments-by-method': 'pagamentos-por-forma.csv',
  customers: 'clientes.csv',
};

export function reportSupportsCsv(type: ReportType): boolean {
  return Boolean(CSV_PATHS[type]);
}

export async function downloadReportCsv(type: ReportType, params: ReportListParams): Promise<void> {
  const path = CSV_PATHS[type];
  if (!path) {
    throw new Error('Este relatório não possui exportação CSV.');
  }

  try {
    const response = await http.get<Blob>(path, {
      params: {
        from: params.from || undefined,
        to: params.to || undefined,
        status: params.status || undefined,
        method: params.method || undefined,
        type: params.type || undefined,
        productId: params.productId || undefined,
        storeId: params.storeId || undefined,
        scope: params.scope || undefined,
      },
      responseType: 'blob',
    });

    const filename = CSV_FILENAMES[type] ?? 'relatorio.csv';
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    throw error;
  }
}
