import EditIcon from '@mui/icons-material/Edit';
import PrintIcon from '@mui/icons-material/Print';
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
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { purchaseRequestsApi } from '@/purchaseRequests/purchaseRequestsApi';
import {
  PURCHASE_REQUEST_PRIORITY_LABELS,
  PURCHASE_REQUEST_STATUS_LABELS,
} from '@/purchaseRequests/types';
import {
  useAnalyzePurchaseRequestMutation,
  useApprovePurchaseRequestMutation,
  useCancelPurchaseRequestMutation,
  useConvertPurchaseRequestMutation,
  usePartiallyApprovePurchaseRequestMutation,
  usePurchaseRequestQuery,
  usePurchaseRequestStatusHistoryQuery,
  useRejectPurchaseRequestMutation,
  useSubmitPurchaseRequestMutation,
} from '@/purchaseRequests/usePurchaseRequests';
import { PERMISSIONS } from '@/types/permissions';
import { formatQuantity } from '@/utils/format';

export function PurchaseRequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = usePurchaseRequestQuery(id);
  const statusHistoryQuery = usePurchaseRequestStatusHistoryQuery(id);
  const submit = useSubmitPurchaseRequestMutation();
  const analyze = useAnalyzePurchaseRequestMutation();
  const approve = useApprovePurchaseRequestMutation();
  const partiallyApprove = usePartiallyApprovePurchaseRequestMutation();
  const reject = useRejectPurchaseRequestMutation();
  const cancel = useCancelPurchaseRequestMutation();
  const convert = useConvertPurchaseRequestMutation();

  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectDialog, setRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [partialDialog, setPartialDialog] = useState(false);
  const [partialQuantities, setPartialQuantities] = useState<Record<string, string>>({});
  const [partialNotes, setPartialNotes] = useState('');
  const [convertDialog, setConvertDialog] = useState(false);
  const [convertSupplierIds, setConvertSupplierIds] = useState('');
  const [convertNotes, setConvertNotes] = useState('');

  if (query.isLoading) return <PageLoader label="Carregando solicitação de compra..." />;
  if (query.isError || !query.data) {
    return <Alert severity="error">Solicitação de compra não encontrada ou indisponível.</Alert>;
  }

  const request = query.data;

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

  const onPrint = async () => {
    if (!id) return;
    try {
      await purchaseRequestsApi.printData(id);
      window.print();
    } catch (error) {
      showError(error);
    }
  };

  const openPartialDialog = () => {
    setPartialQuantities(
      Object.fromEntries(
        request.items.map((item) => [item.id, String(item.pendingQuantity ?? item.quantityRequested)]),
      ),
    );
    setPartialNotes('');
    setPartialDialog(true);
  };

  const submitPartialApproval = () =>
    run(async () => {
      const items = Object.entries(partialQuantities)
        .map(([itemId, value]) => ({
          itemId,
          quantityApproved: Number(value.replace(',', '.')) || 0,
        }))
        .filter((i) => i.quantityApproved >= 0);
      await partiallyApprove.mutateAsync({
        id: request.id,
        payload: { items, notes: partialNotes.trim() || null },
      });
      setPartialDialog(false);
    }, 'Solicitação aprovada parcialmente');

  const submitReject = () =>
    run(async () => {
      if (!rejectReason.trim()) return;
      await reject.mutateAsync({ id: request.id, reason: rejectReason.trim() });
      setRejectDialog(false);
    }, 'Solicitação rejeitada');

  const submitConvert = () =>
    run(async () => {
      const supplierIds = convertSupplierIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const quotation = await convert.mutateAsync({
        id: request.id,
        payload: {
          supplierIds: supplierIds.length > 0 ? supplierIds : null,
          notes: convertNotes.trim() || null,
        },
      });
      setConvertDialog(false);
      navigate(`/purchase-quotations/${quotation.id}`);
    }, 'Solicitação convertida em cotação de compra');

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }} className="purchase-request-print-area">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          gap={2}
          mb={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">Solicitação {request.requestNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={PURCHASE_REQUEST_STATUS_LABELS[request.status]} color="primary" />
              <Chip label={`Loja ${request.storeCode}`} variant="outlined" />
              <Chip label={`Prioridade: ${PURCHASE_REQUEST_PRIORITY_LABELS[request.priority]}`} variant="outlined" />
            </Stack>
            <Typography color="text.secondary">
              Solicitante: {request.requesterName ?? '—'}
              {request.buyerName ? ` · Comprador: ${request.buyerName}` : ''}
              {request.requestingSector ? ` · Setor: ${request.requestingSector}` : ''}
              {request.desiredDate ? ` · Data desejada: ${request.desiredDate}` : ''}
            </Typography>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/purchase-requests" variant="outlined">
              Voltar
            </Button>
            {request.canEdit ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_UPDATE}>
                <Button
                  component={RouterLink}
                  to={`/purchase-requests/${request.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Editar
                </Button>
              </CanAccess>
            ) : null}
            {request.canSubmit ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await submit.mutateAsync(request.id);
                    }, 'Solicitação enviada para análise')
                  }
                >
                  Enviar
                </Button>
              </CanAccess>
            ) : null}
            {request.canAnalyze ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await analyze.mutateAsync(request.id);
                    }, 'Solicitação em análise')
                  }
                >
                  Iniciar análise
                </Button>
              </CanAccess>
            ) : null}
            {request.canApprove ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_APPROVE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await approve.mutateAsync(request.id);
                    }, 'Solicitação aprovada integralmente')
                  }
                >
                  Aprovar
                </Button>
                <Button variant="outlined" disabled={busy} onClick={openPartialDialog}>
                  Aprovar parcialmente
                </Button>
                <Button
                  color="warning"
                  variant="outlined"
                  disabled={busy}
                  onClick={() => setRejectDialog(true)}
                >
                  Rejeitar
                </Button>
              </CanAccess>
            ) : null}
            {request.canConvert ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_CONVERT}>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={busy}
                  onClick={() => setConvertDialog(true)}
                >
                  Converter em cotação
                </Button>
              </CanAccess>
            ) : null}
            {request.canCancel ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_CANCEL}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmCancel(true)}>
                  Cancelar
                </Button>
              </CanAccess>
            ) : null}
            <CanAccess permission={PERMISSIONS.PURCHASE_REQUEST_READ}>
              <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => void onPrint()}>
                Imprimir
              </Button>
            </CanAccess>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell align="right">Qtd solicitada</TableCell>
              <TableCell align="right">Qtd aprovada</TableCell>
              <TableCell align="right">Qtd convertida</TableCell>
              <TableCell align="right">Saldo pendente (API)</TableCell>
              <TableCell>Fornecedor sugerido</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {request.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityRequested)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityApproved)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityConverted)}</TableCell>
                <TableCell align="right">{formatQuantity(item.pendingQuantity)}</TableCell>
                <TableCell>{item.suggestedSupplierName ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {request.justification ? (
          <Typography color="text.secondary" mb={1}>
            Justificativa: {request.justification}
          </Typography>
        ) : null}
        {request.notes ? (
          <Typography color="text.secondary" mb={1}>
            Observações: {request.notes}
          </Typography>
        ) : null}
        {request.rejectionReason ? (
          <Alert severity="warning" sx={{ mt: 1 }}>
            Motivo da rejeição: {request.rejectionReason}
          </Alert>
        ) : null}
        {request.cancellationReason ? (
          <Alert severity="warning" sx={{ mt: 1 }}>
            Motivo do cancelamento: {request.cancellationReason}
          </Alert>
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
                    {entry.fromStatus ? PURCHASE_REQUEST_STATUS_LABELS[entry.fromStatus] : '—'}
                  </TableCell>
                  <TableCell>{PURCHASE_REQUEST_STATUS_LABELS[entry.toStatus]}</TableCell>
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

      <Dialog open={partialDialog} onClose={() => setPartialDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Aprovar parcialmente</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {request.items.map((item) => (
              <TextField
                key={item.id}
                label={`Qtd aprovada — ${item.description}`}
                value={partialQuantities[item.id] ?? ''}
                onChange={(e) =>
                  setPartialQuantities((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                fullWidth
              />
            ))}
            <TextField
              label="Observações"
              value={partialNotes}
              onChange={(e) => setPartialNotes(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPartialDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void submitPartialApproval()} disabled={busy}>
            Confirmar aprovação parcial
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rejeitar solicitação</DialogTitle>
        <DialogContent>
          <TextField
            label="Motivo da rejeição"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            fullWidth
            required
            multiline
            minRows={2}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={() => void submitReject()}
            disabled={busy || !rejectReason.trim()}
          >
            Rejeitar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={convertDialog} onClose={() => setConvertDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Converter em cotação de compra</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Typography color="text.secondary">
              O saldo pendente de cada item será enviado para a nova cotação. A seleção detalhada de
              itens pode ser feita depois, na cotação gerada.
            </Typography>
            <TextField
              label="Fornecedores a convidar (IDs separados por vírgula, opcional)"
              value={convertSupplierIds}
              onChange={(e) => setConvertSupplierIds(e.target.value)}
              fullWidth
            />
            <TextField
              label="Observações"
              value={convertNotes}
              onChange={(e) => setConvertNotes(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConvertDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" color="secondary" onClick={() => void submitConvert()} disabled={busy}>
            Converter
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancelar solicitação de compra</DialogTitle>
        <DialogContent>
          <TextField
            label="Motivo do cancelamento"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            fullWidth
            required
            multiline
            minRows={2}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmCancel(false)} disabled={busy}>
            Voltar
          </Button>
          <Button
            variant="contained"
            color="warning"
            disabled={busy || !cancelReason.trim() || cancel.isPending}
            onClick={() =>
              void run(async () => {
                await cancel.mutateAsync({ id: request.id, reason: cancelReason.trim() });
                setConfirmCancel(false);
              }, 'Solicitação de compra cancelada')
            }
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
