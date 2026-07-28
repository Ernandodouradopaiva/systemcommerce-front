import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type Row = {
  id: string;
  name: string;
  targetUrl: string;
  eventTypes: string;
  status: string;
  consecutiveFailures: number;
};

export function WebhooksPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<Row>>('/api/v1/webhooks', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<Row>[] = [
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'url', label: 'URL', render: (r) => r.targetUrl },
    { id: 'events', label: 'Eventos', render: (r) => r.eventTypes },
    { id: 'status', label: 'Status', render: (r) => r.status },
    { id: 'fail', label: 'Falhas', render: (r) => String(r.consecutiveFailures) },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Webhooks" description="HMAC + outbox transacional na API" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
