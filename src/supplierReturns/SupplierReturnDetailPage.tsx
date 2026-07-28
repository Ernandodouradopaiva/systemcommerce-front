import EditIcon from '@mui/icons-material/Edit';
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { formatDateTime } from '@/inventory/inventoryLabels';
import {
  SUPPLIER_RETURN_ORIGIN_TYPE_LABELS,
  SUPPLIER_RETURN_REASON_LABELS,
  SUPPLIER_RETURN_STATUS_LABELS,
} from '@/supplierReturns/types';
import {
  useApproveSupplierReturnMutation,
  useCancelSupplierReturnMutation,
  useCompleteSupplierReturnMutation,
  useDispatchSupplierReturnMutation,
  useRejectSupplierReturnMutation,
  useSubmitSupplierReturnMutation,
  useSupplierReturnQuery,
  useSupplierReturnStatusHistoryQuery,
} from '@/supplierReturns/useSupplierReturns';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

export function SupplierReturnDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierReturnQuery(id);
  const statusHistoryQuery = useSupplierReturnStatusHistoryQuery(id);

  const submitMutation = useSubmitSupplierReturnMutation();
  const approveMutation = useApproveSupplierReturnMutation();
  const rejectMutation = useRejectSupplierReturnMutation();
  const dispatchMutation = useDispatchSupplierReturnMutation();
  const completeMutation = useCompleteSupplierReturnMutation();
  const cancelMutation = useCancelSupplierReturnMutation();

  const [busy, setBusy] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [confirmComplete, setConfirmComplete] = useState(false);

  const supplierReturn = query.data;

  if (query.isLoading) return <PageLoader label="Carregando devolução..." />;
  if (query.isError || !supplierReturn) {
    return <Alert severity="error">Devolução não encontrada ou indisponível.</Alert>;
  }

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showMessage(success, 'success');
      await query.refetch();
      await statusHistoryQuery.refetch();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2} mb={2}>
          <Stack spacing={1}>
            <Typography variant="h4">Devolução {supplierReturn.returnNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={SUPPLIER_RETURN_STATUS_LABELS[supplierReturn.status]} color="primary" />
              <Chip label={`Loja ${supplierReturn.storeCode}`} variant="outlined" />
              <Chip label={`Depósito ${supplierReturn.warehouseCode}`} variant="outlined" />
              <Chip
                label={SUPPLIER_RETURN_ORIGIN_TYPE_LABELS[supplierReturn.originType]}
                variant="outlined"
              />
            </Stack>
            <Typography color="text.secondary">
              Fornecedor: {supplierReturn.supplierName} · Motivo:{' '}
              {SUPPLIER_RETURN_REASON_LABELS[supplierReturn.reason]}
              {supplierReturn.purchaseOrderNumber
                ? ` · Pedido de origem: ${supplierReturn.purchaseOrderNumber}`
                : ''}
              {supplierReturn.purchaseReceiptNumber
                ? ` · Recebimento de origem: ${supplierReturn.purchaseReceiptNumber}`
                : ''}
            </Typography>
            {supplierReturn.dispatchedAt ? (
              <Typography color="text.secondary">
                Despachada em: {formatDateTime(supplierReturn.dispatchedAt)}
              </Typography>
            ) : null}
            {supplierReturn.completedAt ? (
              <Typography color="text.secondary">
                Concluída em: {formatDateTime(supplierReturn.completedAt)}
              </Typography>
            ) : null}
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/supplier-returns" variant="outlined">
              Voltar
            </Button>
            {supplierReturn.canEdit ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button
                  component={RouterLink}
                  to={`/supplier-returns/${supplierReturn.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Editar
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canSubmit ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await submitMutation.mutateAsync(supplierReturn.id);
                    }, 'Devolução enviada para aprovação')
                  }
                >
                  Enviar p/ aprovação
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canApprove ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await approveMutation.mutateAsync(supplierReturn.id);
                    }, 'Devolução aprovada')
                  }
                >
                  Aprovar
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canReject ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button color="warning" variant="outlined" onClick={() => setRejectDialog(true)}>
                  Rejeitar
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canDispatch ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button
                  variant="contained"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await dispatchMutation.mutateAsync(supplierReturn.id);
                    }, 'Devolução despachada')
                  }
                >
                  Despachar
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canComplete ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_UPDATE}>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={busy}
                  onClick={() => setConfirmComplete(true)}
                >
                  Concluir (baixa estoque)
                </Button>
              </CanAccess>
            ) : null}
            {supplierReturn.canCancel ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_CANCEL}>
                <Button color="error" variant="outlined" onClick={() => setCancelDialog(true)}>
                  Cancelar
                </Button>
              </CanAccess>
            ) : null}
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Produto</TableCell>
              <TableCell align="right">Qtd</TableCell>
              <TableCell align="right">Custo unit.</TableCell>
              <TableCell>Lote</TableCell>
              <TableCell>Validade</TableCell>
              <TableCell>Observações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {supplierReturn.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantity)}</TableCell>
                <TableCell align="right">{item.unitCost != null ? formatMoney(item.unitCost) : '—'}</TableCell>
                <TableCell>{item.batchCode ?? '—'}</TableCell>
                <TableCell>{item.expiryDate ?? '—'}</TableCell>
                <TableCell>{item.notes ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {supplierReturn.reasonNotes ? (
          <Typography mt={2} color="text.secondary">
            Detalhes do motivo: {supplierReturn.reasonNotes}
          </Typography>
        ) : null}
        {supplierReturn.notes ? (
          <Typography color="text.secondary">Observações: {supplierReturn.notes}</Typography>
        ) : null}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Histórico de status
        </Typography>
        {statusHistoryQuery.isLoading ? (
          <PageLoader label="Carregando histórico..." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>De</TableCell>
                <TableCell>Para</TableCell>
                <TableCell>Observações</TableCell>
                <TableCell>Quando</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(statusHistoryQuery.data ?? []).map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {entry.fromStatus ? SUPPLIER_RETURN_STATUS_LABELS[entry.fromStatus] : '—'}
                  </TableCell>
                  <TableCell>{SUPPLIER_RETURN_STATUS_LABELS[entry.toStatus]}</TableCell>
                  <TableCell>{entry.notes ?? '—'}</TableCell>
                  <TableCell>{formatDateTime(entry.changedAt)}</TableCell>
                </TableRow>
              ))}
              {(statusHistoryQuery.data?.length ?? 0) === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary" py={1}>
                      Sem histórico registrado.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        )}
      </Paper>

      <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rejeitar devolução</DialogTitle>
        <DialogContent>
          <TextField
            label="Motivo (obrigatório)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            required
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(false)} disabled={busy}>
            Voltar
          </Button>
          <Button
            variant="contained"
            color="warning"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (!rejectReason.trim()) {
                  throw new Error('Informe o motivo da rejeição.');
                }
                await rejectMutation.mutateAsync({ id: supplierReturn.id, reason: rejectReason.trim() });
                setRejectDialog(false);
              }, 'Devolução rejeitada')
            }
          >
            Confirmar rejeição
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancelar devolução</DialogTitle>
        <DialogContent>
          <TextField
            label="Motivo (opcional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)} disabled={busy}>
            Voltar
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await cancelMutation.mutateAsync({
                  id: supplierReturn.id,
                  reason: cancelReason.trim() || undefined,
                });
                setCancelDialog(false);
              }, 'Devolução cancelada')
            }
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmComplete} onClose={() => setConfirmComplete(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Concluir devolução</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" mt={1}>
            Ao concluir, a API dará baixa oficial no estoque referente aos itens desta devolução. Esta
            ação não é reversível pelo frontend.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmComplete(false)} disabled={busy}>
            Voltar
          </Button>
          <Button
            variant="contained"
            color="secondary"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await completeMutation.mutateAsync(supplierReturn.id);
                setConfirmComplete(false);
              }, 'Devolução concluída — estoque baixado pela API')
            }
          >
            Confirmar conclusão
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
