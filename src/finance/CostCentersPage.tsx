import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type CostCenter } from '@/finance/financeApi';

export function CostCentersPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await financeApi.listCostCenters({ size: 100 });
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<CostCenter>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Centros de custo" description="Prompt 93" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}