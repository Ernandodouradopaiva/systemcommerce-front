export type MoneyCountMetric = {
  totalAmount: number;
  count: number;
};

export type NamedAmountMetric = {
  id: string;
  code: string | null;
  name: string;
  quantityOrCount: number;
  amount: number;
};

export type StatusAmountMetric = {
  status: string;
  count: number;
  totalAmount: number;
};

export type DayAmountMetric = {
  day: string;
  totalAmount: number;
  count: number;
};

export type PaymentMethodMetric = {
  method: string;
  totalAmount: number;
  count: number;
};

export type DashboardSummary = {
  generatedAt: string;
  dayFrom: string;
  dayToExclusive: string;
  monthFrom: string;
  monthToExclusive: string;
  salesToday: MoneyCountMetric;
  salesMonth: MoneyCountMetric;
  averageTicketMonth: number;
  topProducts: NamedAmountMetric[];
  topCustomers: NamedAmountMetric[];
  stockBelowMinimumCount: number;
  salesByStatus: StatusAmountMetric[];
  salesByPeriod: DayAmountMetric[];
  receiptsByPaymentMethod: PaymentMethodMetric[];
};

export type DashboardParams = {
  topLimit?: number;
  periodDays?: number;
  storeId?: string;
  scope?: 'STORE' | 'MULTI' | 'GLOBAL';
};
