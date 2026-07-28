import { Button, Chip } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';

type Shipment = {
  id: string;
  shipmentNumber: string;
  status: string;
  trackingCode?: string | null;
  salesOrderId: string;
};

export function ShipmentsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await http.get<PageResponse<Shipment>>('/api/v1/shipments', {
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

  const columns: DataTableColumn<Shipment>[] = [
    { id: 'number', label: 'Número', render: (r) => r.shipmentNumber },
    { id: 'tracking', label: 'Rastreio', render: (r) => r.trackingCode ?? '—' },
    { id: 'status', label: 'Situação', render: (r) => <Chip size="small" label={r.status} /> },
    {
      id: 'actions',
      label: '',
      render: (r) => (
        <Button component={RouterLink} to={`/shipments/${r.id}`} size="small">
          Detalhe
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Expedições" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </>
  );
}

export function ShipmentDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const [data, setData] = useState<Shipment | null>(null);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      try {
        const res = await http.get(`/api/v1/shipments/${id}`);
        setData((res.data as { data: Shipment }).data);
      } catch (e) {
        showError(e);
      }
    })();
  }, [id, showError]);

  if (!data) return <InlineLoader />;

  return (
    <>
      <PageHeader title={`Expedição ${data.shipmentNumber}`} actions={<Chip label={data.status} />} />
      <Button
        variant="contained"
        sx={{ mr: 1 }}
        onClick={async () => {
          try {
            await http.post(`/api/v1/shipments/${id}/dispatch`);
            showMessage('Expedido', 'success');
          } catch (e) {
            showError(e);
          }
        }}
      >
        Despachar
      </Button>
      <Button
        variant="outlined"
        onClick={async () => {
          try {
            await http.post(`/api/v1/shipments/${id}/deliver`);
            showMessage('Entrega registrada (sem nova baixa de estoque)', 'success');
          } catch (e) {
            showError(e);
          }
        }}
      >
        Confirmar entrega
      </Button>
    </>
  );
}
