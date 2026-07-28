import { Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type BomRow = { id: string; code: string; name: string; versionNumber: number; status: string };

export function BillsOfMaterialsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<BomRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<BomRow>>('/api/v1/bills-of-materials', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<BomRow>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'ver', label: 'Versão', render: (r) => String(r.versionNumber) },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Fichas técnicas (BOM)" description="Lista de BOMs versionadas" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
