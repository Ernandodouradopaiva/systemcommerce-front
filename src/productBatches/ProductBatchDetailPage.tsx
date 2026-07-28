import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type BatchDetail = {
  id: string;
  batchCode: string;
  productSku?: string;
  status: string;
  expiresAt?: string | null;
};

export function ProductBatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<BatchDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    void http
      .get<ApiResponse<BatchDetail>>(`/api/v1/product-batches/${id}`)
      .then((res) => setData(res.data.data))
      .catch(showError);
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={`Lote ${data.batchCode}`}
        actions={<Button onClick={() => navigate('/product-batches')}>Voltar</Button>}
      />
      <Chip label={data.status} />
      <Typography>Produto: {data.productSku ?? '—'}</Typography>
    </Stack>
  );
}
