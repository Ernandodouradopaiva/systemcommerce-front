import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type SerialDetail = { id: string; serialNumber: string; productSku?: string; status: string };

export function SerialNumberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<SerialDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    void http
      .get<ApiResponse<SerialDetail>>(`/api/v1/serial-numbers/${id}`)
      .then((res) => setData(res.data.data))
      .catch(showError);
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={data.serialNumber}
        actions={<Button onClick={() => navigate('/serial-numbers')}>Voltar</Button>}
      />
      <Chip label={data.status} />
      <Typography>Produto: {data.productSku ?? '—'}</Typography>
    </Stack>
  );
}
