import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type PaymentCondition } from '@/finance/financeApi';

export function PaymentConditionsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<PaymentCondition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await financeApi.listPaymentConditions();
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<PaymentCondition>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'type', label: 'Tipo', render: (r) => r.conditionType },
    {
      id: 'pct',
      label: 'Parcelas %',
      render: (r) => (r.installments ?? []).map((i) => `${i.sequenceNo}:${i.percentage}%`).join(' | ') || '—',
    },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Condições de pagamento" description="Vencimentos calculados pela API (Prompt 95)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}