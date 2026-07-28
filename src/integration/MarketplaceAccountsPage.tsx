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
  displayName: string;
  adapterCode: string;
  status: string;
  credentialsConfigured: boolean;
};

export function MarketplaceAccountsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<Row>>('/api/v1/marketplace-accounts', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<Row>[] = [
    { id: 'name', label: 'Conta', render: (r) => r.displayName },
    { id: 'adapter', label: 'Adapter', render: (r) => r.adapterCode },
    { id: 'status', label: 'Status', render: (r) => r.status },
    {
      id: 'creds',
      label: 'Credenciais',
      render: (r) => (r.credentialsConfigured ? 'Configuradas' : '—'),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Contas de marketplace" description="Credenciais cifradas na API (AES-GCM)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
