import type { ReportType } from '@/reports/types';

export const REPORT_OPTIONS: { value: ReportType; label: string; needsPeriod: boolean }[] = [
  { value: 'sales', label: 'Vendas por período', needsPeriod: true },
  { value: 'sales-by-customer', label: 'Vendas por cliente', needsPeriod: true },
  { value: 'sales-by-product', label: 'Vendas por produto', needsPeriod: true },
  { value: 'sales-by-seller', label: 'Vendas por vendedor', needsPeriod: true },
  { value: 'top-sold', label: 'Produtos mais vendidos', needsPeriod: true },
  { value: 'inventory-current', label: 'Estoque atual', needsPeriod: false },
  { value: 'inventory-below-minimum', label: 'Estoque abaixo do mínimo', needsPeriod: false },
  { value: 'inventory-movements', label: 'Movimentações de estoque', needsPeriod: true },
  { value: 'payments', label: 'Pagamentos por período', needsPeriod: true },
  { value: 'payments-by-method', label: 'Pagamentos por forma', needsPeriod: true },
  { value: 'customers', label: 'Clientes cadastrados por período', needsPeriod: true },
];

export function reportLabel(type: ReportType): string {
  return REPORT_OPTIONS.find((item) => item.value === type)?.label ?? type;
}
