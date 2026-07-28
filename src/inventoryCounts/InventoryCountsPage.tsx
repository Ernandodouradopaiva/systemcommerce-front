import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type InventoryCountRow = {
  id: string;
  countNumber: string;
  countType: string;
  status: string;
  storeName?: string;
  warehouseCode?: string;
};

export function InventoryCountsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<InventoryCountRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await http.get<PageResponse<InventoryCountRow>>('/api/v1/inventory-counts', {
          params: { size: 50 },
        });
        setRows(res.data.data);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<InventoryCountRow>[] = [
    { id: 'number', label: 'Número', render: (r) => r.countNumber },
    { id: 'type', label: 'Tipo', render: (r) => r.countType },
    { id: 'status', label: 'Situação', render: (r) => <Chip size="small" label={r.status} /> },
    { id: 'store', label: 'Loja', render: (r) => r.storeName ?? '—' },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/inventory-counts/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Inventário físico" description="Contagens e rotinas de inventário" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
      {!loading && rows.length === 0 ? (
        <Typography color="text.secondary">Nenhum inventário encontrado.</Typography>
      ) : null}
    </Stack>
  );
}
