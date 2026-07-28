import { Button, Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type SerialRow = { id: string; serialNumber: string; productSku?: string; status: string };

export function SerialNumbersPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<SerialRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<SerialRow>>('/api/v1/serial-numbers', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<SerialRow>[] = [
    { id: 'serial', label: 'Série', render: (r) => r.serialNumber },
    { id: 'sku', label: 'Produto', render: (r) => r.productSku ?? '—' },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/serial-numbers/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Números de série" description="Rastreabilidade individual" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
