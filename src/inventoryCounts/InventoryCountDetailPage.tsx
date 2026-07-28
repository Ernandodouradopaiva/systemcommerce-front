import { Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type InventoryCountDetail = {
  id: string;
  countNumber: string;
  countType: string;
  status: string;
  storeName?: string;
  warehouseCode?: string;
  notes?: string | null;
  items?: Array<{ productSku: string; varianceQuantity?: number | null }>;
};

export function InventoryCountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [data, setData] = useState<InventoryCountDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      setLoading(true);
      try {
        const res = await http.get<ApiResponse<InventoryCountDetail>>(`/api/v1/inventory-counts/${id}`);
        setData(res.data.data);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, showError]);

  if (loading) return <InlineLoader />;
  if (!data) return <Typography>Inventário não encontrado.</Typography>;

  return (
    <Stack spacing={2}>
      <PageHeader
        title={`Inventário ${data.countNumber}`}
        description={`${data.storeName ?? ''} · ${data.warehouseCode ?? ''}`}
        actions={
          <Button variant="outlined" onClick={() => navigate('/inventory-counts')}>
            Voltar
          </Button>
        }
      />
      <Chip label={data.status} />
      <Typography variant="body2">Tipo: {data.countType}</Typography>
      {data.notes ? <Typography variant="body2">{data.notes}</Typography> : null}
      <Typography variant="h6">Itens ({data.items?.length ?? 0})</Typography>
      {data.items?.map((item, idx) => (
        <Typography key={idx} variant="body2">
          {item.productSku} — divergência: {item.varianceQuantity ?? '—'}
        </Typography>
      ))}
    </Stack>
  );
}
