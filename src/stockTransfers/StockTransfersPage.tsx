import { Button, Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type TransferRow = {
  id: string;
  number: string;
  status: string;
  originStoreName?: string;
  destinationStoreName?: string;
};

export function StockTransfersPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<TransferRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<TransferRow>>('/api/v1/stock-transfers', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<TransferRow>[] = [
    { id: 'number', label: 'Número', render: (r) => r.number },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
    { id: 'origin', label: 'Origem', render: (r) => r.originStoreName ?? '—' },
    { id: 'dest', label: 'Destino', render: (r) => r.destinationStoreName ?? '—' },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/stock-transfers/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Transferências de estoque" description="Movimentação entre depósitos/lojas" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
