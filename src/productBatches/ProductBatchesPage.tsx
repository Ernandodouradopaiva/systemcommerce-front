import { Button, Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type BatchRow = { id: string; batchCode: string; productSku?: string; status: string; expiresAt?: string | null };

export function ProductBatchesPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<BatchRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await http.get<PageResponse<BatchRow>>('/api/v1/product-batches', { params: { size: 50 } });
        setRows(res.data.data);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<BatchRow>[] = [
    { id: 'code', label: 'Lote', render: (r) => r.batchCode },
    { id: 'sku', label: 'Produto', render: (r) => r.productSku ?? '—' },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
    {
      id: 'expiry',
      label: 'Validade',
      render: (r) => (r.expiresAt ? new Date(r.expiresAt).toLocaleDateString('pt-BR') : '—'),
    },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/product-batches/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Lotes" description="Controle de lotes e validade (FEFO)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
