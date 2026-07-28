import { Button, Chip, Stack, TextField, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

type PickingOrder = {
  id: string;
  pickingNumber: string;
  salesOrderId: string;
  status: string;
};

type PickingDetail = PickingOrder & {
  items: Array<{
    id: string;
    productId: string;
    quantityRequested: number | string;
    quantityPicked: number | string;
    storageLocationCode?: string | null;
  }>;
};

export function PickingOrdersPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<PickingOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await http.get<PageResponse<PickingOrder>>('/api/v1/picking-orders', {
          params: { size: 50 },
        });
        setRows(res.data.data);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<PickingOrder>[] = [
    { id: 'number', label: 'Número', render: (r) => r.pickingNumber },
    { id: 'status', label: 'Situação', render: (r) => <Chip size="small" label={r.status} /> },
    {
      id: 'actions',
      label: '',
      render: (r) => (
        <Button component={RouterLink} to={`/picking-orders/${r.id}`} size="small">
          Abrir
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Separação (picking)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </>
  );
}

export function PickingOrderCollectPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const [detail, setDetail] = useState<PickingDetail | null>(null);
  const [barcode, setBarcode] = useState('');
  const [qty, setQty] = useState('1');

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const res = await http.get<ApiResponse<PickingDetail>>(`/api/v1/picking-orders/${id}`);
      setDetail(res.data.data);
    } catch (e) {
      showError(e);
    }
  }, [id, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!detail) return <InlineLoader />;

  return (
    <>
      <PageHeader
        title={`Picking ${detail.pickingNumber}`}
        actions={<Chip label={detail.status} />}
      />
      <Typography variant="body2" mb={2}>
        Interface otimizada para coletor — quantidades oficiais pela API.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <TextField
          label="Código de barras"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          fullWidth
          autoFocus
        />
        <TextField
          label="Qtd"
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          sx={{ width: 120 }}
        />
        <CanAccess permission={PERMISSIONS.PICKING_MANAGE}>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                await http.post(`/api/v1/picking-orders/${id}/pick-item`, {
                  barcode: barcode.trim(),
                  quantity: Number(qty),
                  idempotencyKey: `${id}-${barcode}-${Date.now()}`,
                });
                showMessage('Item separado', 'success');
                setBarcode('');
                await load();
              } catch (e) {
                showError(e);
              }
            }}
          >
            Confirmar
          </Button>
        </CanAccess>
      </Stack>
      <Stack spacing={1}>
        {detail.items.map((item) => (
          <Typography key={item.id} variant="body2">
            {item.storageLocationCode ?? '—'} · Produto {item.productId.slice(0, 8)} ·{' '}
            {String(item.quantityPicked)}/{String(item.quantityRequested)}
          </Typography>
        ))}
      </Stack>
      <CanAccess permission={PERMISSIONS.PICKING_MANAGE}>
        <Button
          sx={{ mt: 2 }}
          variant="outlined"
          onClick={async () => {
            try {
              await http.post(`/api/v1/picking-orders/${id}/complete`);
              showMessage('Separação concluída', 'success');
              await load();
            } catch (e) {
              showError(e);
            }
          }}
        >
          Concluir separação
        </Button>
      </CanAccess>
    </>
  );
}
