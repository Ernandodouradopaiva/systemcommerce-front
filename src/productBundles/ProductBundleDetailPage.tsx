import { Button, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type BundleDetail = {
  id: string;
  code: string;
  name: string;
  resolvedPrice?: number | null;
  availableQuantity?: number | null;
  items?: Array<{ componentSku: string; quantity: number }>;
};

export function ProductBundleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<BundleDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    void http
      .get<ApiResponse<BundleDetail>>(`/api/v1/product-bundles/${id}`)
      .then((res) => setData(res.data.data))
      .catch(showError);
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={`${data.code} — ${data.name}`}
        actions={<Button onClick={() => navigate('/product-bundles')}>Voltar</Button>}
      />
      <Typography>Preço resolvido: {data.resolvedPrice ?? '—'}</Typography>
      <Typography>Disponível: {data.availableQuantity ?? '—'}</Typography>
      {data.items?.map((item, i) => (
        <Typography key={i} variant="body2">
          {item.componentSku} × {item.quantity}
        </Typography>
      ))}
    </Stack>
  );
}
