import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type PosAggRow = {
  id?: string | null;
  code?: string | null;
  name?: string | null;
  count: number;
  quantity?: number | null;
  totalAmount: number;
  averageTicket?: number | null;
  discountAmount?: number | null;
  extra?: string | null;
};

export type PosPeriodRow = {
  periodDate: string;
  hour?: number | null;
  saleCount: number;
  totalAmount: number;
  averageTicket: number;
  itemQuantity: number;
};

export type PosDashboard = {
  generatedAt: string;
  dayFrom: string;
  dayToExclusive: string;
  storeId?: string | null;
  terminalId?: string | null;
  salesToday: { amount: number; count: number };
  totalReceived: { amount: number; count: number };
  salesInProgress: number;
  openCashSessions: number;
  averageTicket: number;
  itemsSold: number;
  cancellations: number;
  cashDifferences: { amount: number; count: number };
  salesByHour: PosPeriodRow[];
  paymentsByMethod: PosAggRow[];
};

export type PosReportType =
  | 'SALES_BY_STORE'
  | 'SALES_BY_TERMINAL'
  | 'SALES_BY_OPERATOR'
  | 'SALES_BY_SESSION'
  | 'SALES_BY_PERIOD'
  | 'SALES_BY_HOUR'
  | 'AVERAGE_TICKET'
  | 'ITEMS_SOLD'
  | 'TOP_PRODUCTS'
  | 'DISCOUNTS'
  | 'DISCOUNTS_BY_OPERATOR'
  | 'CANCELLATIONS'
  | 'CANCELLED_ITEMS'
  | 'SUSPENDED_SALES'
  | 'PAYMENTS_BY_METHOD'
  | 'WITHDRAWALS'
  | 'SUPPLIES'
  | 'CASH_DIFFERENCES'
  | 'SESSIONS_OPEN'
  | 'SESSIONS_CLOSED'
  | 'AVG_SERVICE_TIME'
  | 'AVG_ITEMS_PER_SALE';

export const POS_REPORT_OPTIONS: { value: PosReportType; label: string }[] = [
  { value: 'SALES_BY_STORE', label: 'Vendas por loja' },
  { value: 'SALES_BY_TERMINAL', label: 'Vendas por terminal' },
  { value: 'SALES_BY_OPERATOR', label: 'Vendas por operador' },
  { value: 'SALES_BY_SESSION', label: 'Vendas por sessão' },
  { value: 'SALES_BY_PERIOD', label: 'Vendas por período' },
  { value: 'SALES_BY_HOUR', label: 'Vendas por hora' },
  { value: 'AVERAGE_TICKET', label: 'Ticket médio' },
  { value: 'ITEMS_SOLD', label: 'Itens vendidos' },
  { value: 'TOP_PRODUCTS', label: 'Produtos mais vendidos' },
  { value: 'DISCOUNTS', label: 'Descontos concedidos' },
  { value: 'DISCOUNTS_BY_OPERATOR', label: 'Descontos por operador' },
  { value: 'CANCELLATIONS', label: 'Cancelamentos' },
  { value: 'CANCELLED_ITEMS', label: 'Itens cancelados' },
  { value: 'SUSPENDED_SALES', label: 'Vendas suspensas' },
  { value: 'PAYMENTS_BY_METHOD', label: 'Pagamentos por forma' },
  { value: 'WITHDRAWALS', label: 'Sangrias' },
  { value: 'SUPPLIES', label: 'Suprimentos' },
  { value: 'CASH_DIFFERENCES', label: 'Diferenças de caixa' },
  { value: 'SESSIONS_OPEN', label: 'Sessões abertas' },
  { value: 'SESSIONS_CLOSED', label: 'Sessões fechadas' },
  { value: 'AVG_SERVICE_TIME', label: 'Tempo médio de atendimento' },
  { value: 'AVG_ITEMS_PER_SALE', label: 'Média de itens por venda' },
];

export type PosReportParams = {
  from?: string;
  to?: string;
  storeId?: string;
  terminalId?: string;
  operatorId?: string;
  cashSessionId?: string;
  paymentMethod?: string;
  status?: string;
  productId?: string;
  customerId?: string;
  page?: number;
  size?: number;
};

export const posReportsApi = {
  dashboard(params?: { storeId?: string; terminalId?: string }) {
    return http.get<ApiResponse<PosDashboard>>('/api/v1/pos/dashboard', { params });
  },

  aggregate(type: PosReportType, params?: PosReportParams) {
    if (type === 'SALES_BY_PERIOD') {
      return http.get<PageResponse<PosPeriodRow>>('/api/v1/pos/reports/period/daily', { params });
    }
    if (type === 'SALES_BY_HOUR') {
      return http.get<PageResponse<PosPeriodRow>>('/api/v1/pos/reports/period/hourly', { params });
    }
    return http.get<PageResponse<PosAggRow>>(`/api/v1/pos/reports/${type}`, { params });
  },

  exportCsv(type: PosReportType, params?: PosReportParams) {
    return http.get(`/api/v1/pos/reports/${type}/export`, {
      params: { ...params, format: 'CSV' },
      responseType: 'blob',
    });
  },

  exportPdf(type: PosReportType, params?: PosReportParams) {
    return http.get(`/api/v1/pos/reports/${type}/export`, {
      params: { ...params, format: 'PDF' },
      responseType: 'blob',
    });
  },
};
