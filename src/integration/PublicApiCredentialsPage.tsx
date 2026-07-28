import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type Row = { id: string; clientId: string; name: string; scopes: string; revokedAt?: string };

export function PublicApiCredentialsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<Row>>('/api/v1/public-api-credentials', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<Row>[] = [
    { id: 'client', label: 'Client ID', render: (r) => r.clientId },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'scopes', label: 'Escopos', render: (r) => r.scopes },
    { id: 'rev', label: 'Revogada', render: (r) => (r.revokedAt ? 'Sim' : 'Não') },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Credenciais API pública"
        description="Secret só na criação — nunca armazenado no frontend"
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
