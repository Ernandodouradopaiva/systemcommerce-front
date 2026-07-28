import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type PayableInstallment } from '@/finance/financeApi';

export function PayableAgendaPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<PayableInstallment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void (async () => {
      try {
        const today = new Date();
        const from = today.toISOString().slice(0, 10);
        const toDate = new Date(today); toDate.setDate(toDate.getDate() + 30);
        const res = await financeApi.payableAgenda(from, toDate.toISOString().slice(0, 10));
        setRows(res.data.data ?? []);
      } catch (e) { showError(e); } finally { setLoading(false); }
    })();
  }, [showError]);
  const columns: DataTableColumn<PayableInstallment>[] = [
    { id: 'n', label: 'Parcela', render: (r) => String(r.installmentNumber) },
    { id: 'due', label: 'Vencimento', render: (r) => r.dueDate },
    { id: 'orig', label: 'Valor', render: (r) => String(r.originalAmount) },
    { id: 'bal', label: 'Saldo', render: (r) => String(r.balanceAmount) },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];
  return (
    <Stack spacing={2}>
      <PageHeader title="Agenda de vencimentos a pagar" description="Prompt 97 — próximos 30 dias" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}