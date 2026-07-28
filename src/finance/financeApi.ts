import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

const ORG = 'b1000000-0000-4000-8000-000000000001';

export const financeApi = {
  listAccounts(params: { page?: number; size?: number; search?: string; status?: string } = {}) {
    return http.get<PageResponse<FinancialAccount>>('/api/v1/financial-accounts', {
      params: { organizationId: ORG, page: params.page ?? 0, size: params.size ?? 50, search: params.search || undefined, status: params.status || undefined },
    });
  },
  treeAccounts() {
    return http.get<ApiResponse<FinancialAccount[]>>('/api/v1/financial-accounts/tree', { params: { organizationId: ORG } });
  },
  listCostCenters(params: { page?: number; size?: number; search?: string } = {}) {
    return http.get<PageResponse<CostCenter>>('/api/v1/cost-centers', {
      params: { organizationId: ORG, page: params.page ?? 0, size: params.size ?? 50, search: params.search || undefined },
    });
  },
  listBanks() {
    return http.get<PageResponse<Bank>>('/api/v1/banks', { params: { organizationId: ORG, size: 100 } });
  },
  listBankAccounts() {
    return http.get<ApiResponse<BankAccount[]>>('/api/v1/bank-accounts', { params: { organizationId: ORG } });
  },
  listPaymentMethods() {
    return http.get<PageResponse<PaymentMethod>>('/api/v1/payment-methods', { params: { organizationId: ORG, size: 100 } });
  },
  listPaymentConditions() {
    return http.get<PageResponse<PaymentCondition>>('/api/v1/payment-conditions', { params: { organizationId: ORG, size: 100 } });
  },
  listPayables(params: { page?: number; size?: number; status?: string; search?: string } = {}) {
    return http.get<PageResponse<Payable>>('/api/v1/payables', {
      params: { organizationId: ORG, page: params.page ?? 0, size: params.size ?? 50, status: params.status || undefined, search: params.search || undefined },
    });
  },
  payableAgenda(from?: string, to?: string) {
    return http.get<ApiResponse<PayableInstallment[]>>('/api/v1/payables/agenda', { params: { organizationId: ORG, from, to } });
  },
  listReceivables(params: { page?: number; size?: number; status?: string } = {}) {
    return http.get<PageResponse<Receivable>>('/api/v1/receivables', {
      params: { organizationId: ORG, page: params.page ?? 0, size: params.size ?? 50, status: params.status || undefined },
    });
  },
  receivableAgenda(from?: string, to?: string) {
    return http.get<ApiResponse<ReceivableInstallment[]>>('/api/v1/receivables/agenda', { params: { organizationId: ORG, from, to } });
  },
};

export type FinancialAccount = {
  id: string; code: string; name: string; accountType: string; nature: string; acceptsPosting: boolean; status: string; usable: boolean; children?: FinancialAccount[];
};
export type CostCenter = { id: string; code: string; name: string; status: string; usable: boolean };
export type Bank = { id: string; code: string; name: string };
export type BankAccount = { id: string; code: string; name: string; bankName: string; agency: string; accountNumber: string; currentBalance: number; status: string };
export type PaymentMethod = { id: string; code: string; name: string; methodType: string; status: string };
export type PaymentCondition = { id: string; code: string; name: string; conditionType: string; status: string; installments?: { sequenceNo: number; percentage: number }[] };
export type Payable = { id: string; documentNumber?: string; supplierName?: string; totalAmount: number; paidAmount: number; balanceAmount: number; status: string; issueDate: string };
export type PayableInstallment = { id: string; installmentNumber: number; dueDate: string; originalAmount: number; balanceAmount: number; status: string };
export type Receivable = { id: string; documentNumber?: string; customerName?: string; totalAmount: number; receivedAmount: number; balanceAmount: number; status: string; issueDate: string };
export type ReceivableInstallment = { id: string; installmentNumber: number; dueDate: string; originalAmount: number; balanceAmount: number; status: string };