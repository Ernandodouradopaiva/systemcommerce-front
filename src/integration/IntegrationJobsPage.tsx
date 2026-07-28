import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type Row = { id: string; jobType: string; status: string; attemptCount: number; lastError?: string };

export function IntegrationJobsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<Row>>('/api/v1/integration-jobs', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<Row>[] = [
    { id: 'type', label: 'Tipo', render: (r) => r.jobType },
    { id: 'status', label: 'Status', render: (r) => r.status },
    { id: 'attempts', label: 'Tentativas', render: (r) => String(r.attemptCount) },
    { id: 'err', label: 'Último erro', render: (r) => r.lastError ?? '—' },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Jobs de integração" description="Retry com limite e dead-letter na API" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
