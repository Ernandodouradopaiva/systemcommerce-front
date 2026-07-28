import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type Row = { id: string; code: string; name: string; channelType: string };

export function SalesChannelsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<Row>>('/api/v1/sales-channels', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<Row>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'type', label: 'Tipo', render: (r) => r.channelType },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Canais de venda"
        description="Hub genérico de marketplaces — sem secrets no frontend"
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
