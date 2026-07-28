import EditIcon from '@mui/icons-material/Edit';
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageLoader } from '@/components/PageLoader';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { SalePaymentsPanel } from '@/sales/SalePaymentsPanel';
import { SaleTotalsSummary } from '@/sales/SaleTotalsSummary';
import { saleStatusColor, saleStatusLabel } from '@/sales/saleLabels';
import type { SaleItem, SaleStatusHistory } from '@/sales/types';
import {
  useCancelSaleMutation,
  useConfirmSaleMutation,
  useSaleQuery,
  useSaleStatusHistoryQuery,
} from '@/sales/useSales';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

export function SaleDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const saleQuery = useSaleQuery(id);
  const historyQuery = useSaleStatusHistoryQuery(id);
  const confirmMutation = useConfirmSaleMutation();
  const cancelMutation = useCancelSaleMutation();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (saleQuery.isError) {
      showError(saleQuery.error);
    }
  }, [saleQuery.isError, saleQuery.error, showError]);

  if (saleQuery.isLoading) {
    return <PageLoader label="Carregando venda..." />;
  }

  if (!saleQuery.data) {
    return <Alert severity="error">Venda não encontrada.</Alert>;
  }

  const sale = saleQuery.data;

  const onConfirm = async () => {
    if (!id) {
      return;
    }
    try {
      const confirmed = await confirmMutation.mutateAsync(id);
      showMessage(`Venda ${confirmed.saleNumber} confirmada`, 'success');
      setConfirmOpen(false);
    } catch (error) {
      showError(error);
      setConfirmOpen(false);
    }
  };

  const onCancel = async () => {
    if (!id || !cancelReason.trim()) {
      showMessage('Informe o motivo do cancelamento', 'warning');
      return;
    }
    try {
      await cancelMutation.mutateAsync({ id, payload: { reason: cancelReason.trim() } });
      showMessage('Venda cancelada pela API', 'success');
      setCancelOpen(false);
      setCancelReason('');
    } catch (error) {
      showError(error);
    }
  };

  const itemColumns: DataTableColumn<SaleItem>[] = [
    {
      id: 'product',
      label: 'Produto',
      render: (row) => `${row.productSku} — ${row.productName}`,
    },
    {
      id: 'qty',
      label: 'Qtd',
      align: 'right',
      render: (row) => formatQuantity(row.quantity),
    },
    {
      id: 'unit',
      label: 'Preço unit.',
      align: 'right',
      render: (row) => formatMoney(row.unitPrice),
    },
    {
      id: 'disc',
      label: 'Desconto',
      align: 'right',
      render: (row) => formatMoney(row.discountAmount),
    },
    {
      id: 'total',
      label: 'Total',
      align: 'right',
      render: (row) => formatMoney(row.lineTotal),
    },
  ];

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ md: 'flex-start' }}
          gap={2}
          mb={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">Venda {sale.saleNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={saleStatusLabel(sale.status)} color={saleStatusColor(sale.status)} />
              {sale.channel ? (
                <Chip
                  label={sale.channel === 'POS' ? 'Canal: PDV' : 'Canal: ERP'}
                  color={sale.channel === 'POS' ? 'secondary' : 'default'}
                  variant="outlined"
                />
              ) : null}
              <Chip label={`Data: ${formatDateTime(sale.saleDate)}`} variant="outlined" />
            </Stack>
            <Typography color="text.secondary">
              Cliente: {sale.customerName ?? '—'} · Vendedor: {sale.sellerName}
            </Typography>
            {sale.notes ? (
              <Typography variant="body2">Observações: {sale.notes}</Typography>
            ) : null}
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/sales" variant="outlined">
              Voltar
            </Button>
            {sale.canEdit ? (
              <CanAccess permission={PERMISSIONS.SALE_CREATE}>
                <Button
                  component={RouterLink}
                  to={`/sales/${sale.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Continuar edição
                </Button>
              </CanAccess>
            ) : null}
            {sale.canConfirm ? (
              <CanAccess permission={PERMISSIONS.SALE_CONFIRM}>
                <Button variant="contained" onClick={() => setConfirmOpen(true)}>
                  Confirmar
                </Button>
              </CanAccess>
            ) : null}
            {sale.canCancel ? (
              <CanAccess permission={PERMISSIONS.SALE_CANCEL}>
                <Button color="error" variant="outlined" onClick={() => setCancelOpen(true)}>
                  Cancelar venda
                </Button>
              </CanAccess>
            ) : null}
          </Stack>
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} gap={3}>
          <Stack flex={1} spacing={2}>
            <Typography variant="h6">Itens</Typography>
            <DataTable
              columns={itemColumns}
              rows={sale.items}
              rowKey={(row) => row.id}
              emptyMessage="Sem itens."
            />
          </Stack>
          <Paper variant="outlined" sx={{ p: 2, minWidth: { md: 280 } }}>
            <Typography variant="h6" gutterBottom>
              Resumo oficial
            </Typography>
            <SaleTotalsSummary sale={sale} />
          </Paper>
        </Stack>
      </Paper>

      <SalePaymentsPanel saleId={sale.id} enabled={sale.canReceivePayment} />

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Histórico de status
        </Typography>
        {historyQuery.isLoading ? (
          <Typography color="text.secondary">Carregando histórico...</Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Quando</TableCell>
                <TableCell>De</TableCell>
                <TableCell>Para</TableCell>
                <TableCell>Motivo</TableCell>
                <TableCell>Usuário</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(historyQuery.data ?? []).map((row: SaleStatusHistory) => (
                <TableRow key={row.id}>
                  <TableCell>{formatDateTime(row.changedAt)}</TableCell>
                  <TableCell>{row.fromStatus ? saleStatusLabel(row.fromStatus) : '—'}</TableCell>
                  <TableCell>{saleStatusLabel(row.toStatus)}</TableCell>
                  <TableCell>{row.reason ?? '—'}</TableCell>
                  <TableCell>{row.changedByName ?? '—'}</TableCell>
                </TableRow>
              ))}
              {(historyQuery.data ?? []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>Sem histórico.</TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        )}
      </Paper>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirmar venda"
        description="A API validará estoque e baixará saldos. Operação idempotente no servidor."
        confirmLabel="Confirmar"
        loading={confirmMutation.isPending}
        onConfirm={() => void onConfirm()}
        onCancel={() => setConfirmOpen(false)}
      />

      <Dialog open={cancelOpen} onClose={cancelMutation.isPending ? undefined : () => setCancelOpen(false)}>
        <DialogTitle>Cancelar venda</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            O cancelamento exige motivo. Se já confirmada, a API restaura o estoque.
          </Typography>
          <TextField
            fullWidth
            autoFocus
            label="Motivo"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            inputProps={{ 'aria-label': 'Motivo do cancelamento da venda' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelOpen(false)} disabled={cancelMutation.isPending}>
            Voltar
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void onCancel()}
            disabled={cancelMutation.isPending}
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
