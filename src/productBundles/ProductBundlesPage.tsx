import { Button, Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type BundleRow = { id: string; code: string; name: string; status: string; bundleType: string };

export function ProductBundlesPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<BundleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<BundleRow>>('/api/v1/product-bundles', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<BundleRow>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'type', label: 'Tipo', render: (r) => r.bundleType },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/product-bundles/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Kits e combos" description="Produtos compostos" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
