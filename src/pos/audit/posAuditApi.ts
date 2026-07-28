import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

export type PosAuditLog = {
  id: string;
  eventCode?: string | null;
  outcome?: string | null;
  errorCode?: string | null;
  module: string;
  entityName: string;
  entityId?: string | null;
  action?: string | null;
  storeId?: string | null;
  terminalId?: string | null;
  cashSessionId?: string | null;
  saleId?: string | null;
  operatorId?: string | null;
  operatorName?: string | null;
  authorizedById?: string | null;
  authorizedByName?: string | null;
  performedById?: string | null;
  performedByName?: string | null;
  before?: unknown;
  after?: unknown;
  details?: string | null;
  ipAddress?: string | null;
  correlationId?: string | null;
  performedAt: string;
};

export type PosAuditListParams = {
  page?: number;
  size?: number;
  storeId?: string;
  terminalId?: string;
  cashSessionId?: string;
  saleId?: string;
  operatorId?: string;
  eventCode?: string;
  outcome?: string;
  from?: string;
  to?: string;
};

export const POS_AUDIT_EVENT_OPTIONS: { value: string; label: string }[] = [
  { value: 'CASH_OPEN', label: 'Abertura de caixa' },
  { value: 'CASH_OPEN_DENIED', label: 'Abertura negada' },
  { value: 'CASH_CLOSE', label: 'Fechamento' },
  { value: 'CASH_CLOSE_DIFFERENCE', label: 'Diferença de fechamento' },
  { value: 'CASH_SUPPLY', label: 'Suprimento' },
  { value: 'CASH_WITHDRAWAL', label: 'Sangria' },
  { value: 'CASH_AUTHORIZATION', label: 'Autorização' },
  { value: 'SALE_ITEM_ADD', label: 'Inclusão de item' },
  { value: 'SALE_ITEM_REMOVE', label: 'Remoção de item' },
  { value: 'SALE_ITEM_QTY_CHANGE', label: 'Alteração de quantidade' },
  { value: 'DISCOUNT_REQUESTED', label: 'Desconto solicitado' },
  { value: 'DISCOUNT_APPROVED', label: 'Desconto aprovado' },
  { value: 'DISCOUNT_DENIED', label: 'Desconto negado' },
  { value: 'SALE_SUSPEND', label: 'Suspensão' },
  { value: 'SALE_RESUME', label: 'Recuperação' },
  { value: 'PAYMENT', label: 'Pagamento' },
  { value: 'PAYMENT_ATTEMPT', label: 'Tentativa de pagamento' },
  { value: 'SALE_CANCEL', label: 'Cancelamento' },
  { value: 'PAYMENT_REFUND', label: 'Estorno' },
  { value: 'RECEIPT_PRINT', label: 'Impressão' },
  { value: 'RECEIPT_REPRINT', label: 'Reimpressão' },
  { value: 'SETTINGS_CHANGE', label: 'Alteração de configuração' },
  { value: 'ADMIN_ACCESS', label: 'Acesso administrativo' },
];

export const POS_AUDIT_OUTCOME_OPTIONS = [
  { value: 'SUCCESS', label: 'Sucesso' },
  { value: 'DENIED', label: 'Negado' },
  { value: 'FAILED', label: 'Falha' },
  { value: 'ATTEMPT', label: 'Tentativa' },
];

export const posAuditApi = {
  list(params: PosAuditListParams) {
    return http.get<PageResponse<PosAuditLog>>('/api/v1/pos/audit-logs', { params });
  },
};
