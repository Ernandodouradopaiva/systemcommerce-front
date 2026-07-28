import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type Receivable } from '@/finance/financeApi';

export function ReceivablesPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Receivable[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void (async () => {
      try {
        const res = await financeApi.listReceivables({ size: 100 });
        setRows(res.data.data ?? []);
      } catch (e) { showError(e); } finally { setLoading(false); }
    })();
  }, [showError]);
  const columns: DataTableColumn<Receivable>[] = [
    { id: 'doc', label: 'Documento', render: (r) => r.documentNumber ?? '—' },
    { id: 'cust', label: 'Cliente', render: (r) => r.customerName ?? '—' },
    { id: 'issue', label: 'Emissão', render: (r) => r.issueDate },
    { id: 'total', label: 'Total', render: (r) => String(r.totalAmount) },
    { id: 'balance', label: 'Saldo', render: (r) => String(r.balanceAmount) },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];
  return (
    <Stack spacing={2}>
      <PageHeader title="Contas a receber" description="Prompt 99 — saldo e status pela API" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}