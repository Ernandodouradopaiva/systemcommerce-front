import { Button, Chip, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type ProductionOrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  quantityPlanned: number;
  quantityCompleted: number;
};

export function ProductionOrdersPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<ProductionOrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void http
      .get<PageResponse<ProductionOrderRow>>('/api/v1/production-orders', { params: { size: 50 } })
      .then((res) => setRows(res.data.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, [showError]);

  const columns: DataTableColumn<ProductionOrderRow>[] = [
    { id: 'number', label: 'OP', render: (r) => r.orderNumber },
    { id: 'status', label: 'Status', render: (r) => <Chip size="small" label={r.status} /> },
    { id: 'planned', label: 'Planejado', render: (r) => String(r.quantityPlanned) },
    { id: 'done', label: 'Concluído', render: (r) => String(r.quantityCompleted) },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Button component={RouterLink} to={`/production-orders/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Ordens de produção" description="Produção e consumo de insumos" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
