import { Button, Chip, Stack, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { PageResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

type StockReservation = {
  id: string;
  reservationNumber: string;
  originType: string;
  originNumber?: string | null;
  status: string;
  warehouseId: string;
  expiresAt?: string | null;
};

export function StockReservationsPage() {
  const { showError, showMessage } = useGlobalError();
  const [rows, setRows] = useState<StockReservation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await http.get<PageResponse<StockReservation>>('/api/v1/stock-reservations', {
        params: { size: 50 },
      });
      setRows(res.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    void load();
  }, [load]);

  const release = async (id: string) => {
    try {
      await http.post(`/api/v1/stock-reservations/${id}/release`);
      showMessage('Reserva liberada', 'success');
      await load();
    } catch (e) {
      showError(e);
    }
  };

  const columns: DataTableColumn<StockReservation>[] = [
    { id: 'number', label: 'Número', render: (r) => r.reservationNumber },
    { id: 'origin', label: 'Origem', render: (r) => `${r.originType} ${r.originNumber ?? ''}`.trim() },
    {
      id: 'status',
      label: 'Situação',
      render: (r) => <Chip size="small" label={r.status} />,
    },
    {
      id: 'expires',
      label: 'Expira',
      render: (r) => (r.expiresAt ? new Date(r.expiresAt).toLocaleString('pt-BR') : '—'),
    },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) =>
        r.status === 'ACTIVE' ? (
          <CanAccess permission={PERMISSIONS.STOCK_RESERVATION_MANAGE}>
            <Button size="small" onClick={() => void release(r.id)}>
              Liberar
            </Button>
          </CanAccess>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader title="Reservas de estoque" />
      <Typography variant="body2" color="text.secondary" mb={2}>
        A reserva reduz o saldo disponível, não o físico. Totais e saldos vêm exclusivamente da API.
      </Typography>
      {loading ? (
        <InlineLoader />
      ) : (
        <Stack spacing={2}>
          <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />
          <Button component={RouterLink} to="/sales-orders" variant="outlined">
            Ir para pedidos de venda
          </Button>
        </Stack>
      )}
    </>
  );
}
