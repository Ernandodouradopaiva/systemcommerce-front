import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type TransferDetail = {
  id: string;
  number: string;
  status: string;
  originStoreName?: string;
  destinationStoreName?: string;
  items?: Array<{ productSku: string; quantityRequested: number }>;
};

export function StockTransferDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<TransferDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    void http
      .get<ApiResponse<TransferDetail>>(`/api/v1/stock-transfers/${id}`)
      .then((res) => setData(res.data.data))
      .catch(showError);
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={`Transferência ${data.number}`}
        actions={<Button onClick={() => navigate('/stock-transfers')}>Voltar</Button>}
      />
      <Chip label={data.status} />
      <Typography>
        {data.originStoreName ?? '—'} → {data.destinationStoreName ?? '—'}
      </Typography>
      {data.items?.map((item, i) => (
        <Typography key={i} variant="body2">
          {item.productSku} — solicitado: {item.quantityRequested}
        </Typography>
      ))}
    </Stack>
  );
}
