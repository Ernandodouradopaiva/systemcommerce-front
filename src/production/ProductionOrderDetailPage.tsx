import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type ProductionOrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  quantityPlanned: number;
  quantityCompleted: number;
  unitCost?: number | null;
  totalCost?: number | null;
};

export function ProductionOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<ProductionOrderDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    void http
      .get<ApiResponse<ProductionOrderDetail>>(`/api/v1/production-orders/${id}`)
      .then((res) => setData(res.data.data))
      .catch(showError);
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={`OP ${data.orderNumber}`}
        actions={<Button onClick={() => navigate('/production-orders')}>Voltar</Button>}
      />
      <Chip label={data.status} />
      <Typography>
        Planejado: {data.quantityPlanned} · Concluído: {data.quantityCompleted}
      </Typography>
      <Typography>Custo unitário: {data.unitCost ?? '—'} · Total: {data.totalCost ?? '—'}</Typography>
    </Stack>
  );
}
