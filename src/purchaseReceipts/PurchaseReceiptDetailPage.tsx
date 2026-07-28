import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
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
import { createIdempotencyKey } from '@/pos/posIdempotency';
import {
  PURCHASE_RECEIPT_STATUS_LABELS,
  type GoodsReceiptItemInspectionPayload,
} from '@/purchaseReceipts/types';
import {
  useAcceptPurchaseReceiptMutation,
  useCancelPurchaseReceiptMutation,
  useInspectPurchaseReceiptMutation,
  usePostPurchaseReceiptToInventoryMutation,
  usePurchaseReceiptQuery,
  usePurchaseReceiptStatusHistoryQuery,
  useRejectPurchaseReceiptMutation,
} from '@/purchaseReceipts/usePurchaseReceipts';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

const DIVERGENCE_TYPE_OPTIONS = [
  { value: '', label: '—' },
  { value: 'QUANTITY', label: 'Quantidade' },
  { value: 'QUALITY', label: 'Qualidade' },
  { value: 'PRODUCT', label: 'Produto' },
  { value: 'DOCUMENT', label: 'Documento' },
  { value: 'OTHER', label: 'Outro' },
];

type InspectionForm = {
  receiptItemId: string;
  productName: string;
  quantityReceived: number | string;
  quantityAccepted: string;
  divergenceDescription: string;
  divergenceType: string;
};

export function PurchaseReceiptDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const query = usePurchaseReceiptQuery(id);
  const statusHistoryQuery = usePurchaseReceiptStatusHistoryQuery(id);

  const inspectMutation = useInspectPurchaseReceiptMutation();
  const acceptMutation = useAcceptPurchaseReceiptMutation();
  const postMutation = usePostPurchaseReceiptToInventoryMutation();
  const rejectMutation = useRejectPurchaseReceiptMutation();
  const cancelMutation = useCancelPurchaseReceiptMutation();

  const [busy, setBusy] = useState(false);
  const [inspectDialog, setInspectDialog] = useState(false);
  const [inspectionItems, setInspectionItems] = useState<InspectionForm[]>([]);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const receipt = query.data;

  if (query.isLoading) return <PageLoader label="Carregando recebimento..." />;
  if (query.isError || !receipt) {
    return <Alert severity="error">Recebimento não encontrado ou indisponível.</Alert>;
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

  const openInspectDialog = () => {
    setInspectionItems(
      receipt.items.map((item) => ({
        receiptItemId: item.id,
        productName: item.productName,
        quantityReceived: item.quantityReceived,
        quantityAccepted:
          item.quantityAccepted != null ? String(item.quantityAccepted) : String(item.quantityReceived),
        divergenceDescription: '',
        divergenceType: '',
      })),
    );
    setInspectDialog(true);
  };

  const submitInspection = () =>
    run(async () => {
      const items: GoodsReceiptItemInspectionPayload[] = inspectionItems.map((item) => ({
        receiptItemId: item.receiptItemId,
        quantityAccepted: item.quantityAccepted.trim() ? Number(item.quantityAccepted) : null,
        divergenceDescription: item.divergenceDescription.trim() || null,
        divergenceType: item.divergenceType || null,
      }));
      await inspectMutation.mutateAsync({ id: receipt.id, payload: { items } });
      setInspectDialog(false);
    }, 'Inspeção registrada pela API');

  const submitAccept = () =>
    run(async () => {
      await acceptMutation.mutateAsync({ id: receipt.id });
    }, 'Recebimento aceito');

  const submitPost = () =>
    run(async () => {
      await postMutation.mutateAsync({ id: receipt.id, idempotencyKey: createIdempotencyKey('receipt') });
    }, 'Recebimento postado no estoque pela API');

  const submitReject = () =>
    run(async () => {
      if (!rejectReason.trim()) {
        throw new Error('Informe o motivo da rejeição.');
      }
      await rejectMutation.mutateAsync({ id: receipt.id, reason: rejectReason.trim() });
      setRejectDialog(false);
    }, 'Recebimento rejeitado');

  const submitCancel = () =>
    run(async () => {
      await cancelMutation.mutateAsync({ id: receipt.id, reason: cancelReason.trim() || undefined });
      setCancelDialog(false);
    }, 'Recebimento cancelado');

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2} mb={2}>
          <Stack spacing={1}>
            <Typography variant="h4">Recebimento {receipt.receiptNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={PURCHASE_RECEIPT_STATUS_LABELS[receipt.status]} color="primary" />
              <Chip label={`Loja ${receipt.storeCode}`} variant="outlined" />
              <Chip label={`Depósito ${receipt.warehouseCode}`} variant="outlined" />
            </Stack>
            <Typography color="text.secondary">
              Pedido: {receipt.purchaseOrderNumber} · Fornecedor: {receipt.supplierName}
              {receipt.invoiceNumber ? ` · NF: ${receipt.invoiceNumber}` : ''}
              {receipt.receivedByName ? ` · Recebido por: ${receipt.receivedByName}` : ''}
            </Typography>
            {receipt.postedAt ? (
              <Typography color="text.secondary">
                Postado no estoque em: {formatDateTime(receipt.postedAt)}
              </Typography>
            ) : null}
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to={`/purchase-orders/${receipt.purchaseOrderId}`} variant="outlined">
              Ver pedido
            </Button>
            <Button component={RouterLink} to="/purchase-receipts" variant="outlined">
              Voltar à lista
            </Button>
            {receipt.canInspect ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_CREATE}>
                <Button variant="outlined" disabled={busy} onClick={openInspectDialog}>
                  Inspecionar
                </Button>
              </CanAccess>
            ) : null}
            {receipt.canAccept ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_CREATE}>
                <Button variant="outlined" disabled={busy} onClick={() => void submitAccept()}>
                  Aceitar
                </Button>
              </CanAccess>
            ) : null}
            {receipt.canPostToInventory ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_POST}>
                <Button variant="contained" color="secondary" disabled={busy} onClick={() => void submitPost()}>
                  Postar no estoque
                </Button>
              </CanAccess>
            ) : null}
            {receipt.canReject ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_CREATE}>
                <Button color="warning" variant="outlined" onClick={() => setRejectDialog(true)}>
                  Rejeitar
                </Button>
              </CanAccess>
            ) : null}
            {receipt.canCancel ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_CREATE}>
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
              <TableCell>Produto</TableCell>
              <TableCell align="right">Pedida</TableCell>
              <TableCell align="right">Recebida</TableCell>
              <TableCell align="right">Recusada</TableCell>
              <TableCell align="right">Aceita (API)</TableCell>
              <TableCell align="right">Divergente (API)</TableCell>
              <TableCell align="right">Custo unit.</TableCell>
              <TableCell>Lote</TableCell>
              <TableCell>Validade</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {receipt.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityOrdered)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityReceived)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityRejected)}</TableCell>
                <TableCell align="right">
                  {item.quantityAccepted != null ? formatQuantity(item.quantityAccepted) : '—'}
                </TableCell>
                <TableCell align="right">{formatQuantity(item.quantityDivergent)}</TableCell>
                <TableCell align="right">{item.unitCost != null ? formatMoney(item.unitCost) : '—'}</TableCell>
                <TableCell>{item.batchCode ?? '—'}</TableCell>
                <TableCell>{item.expiryDate ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {receipt.notes ? (
          <Typography mt={2} color="text.secondary">
            Observações: {receipt.notes}
          </Typography>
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
                    {entry.fromStatus ? PURCHASE_RECEIPT_STATUS_LABELS[entry.fromStatus] : '—'}
                  </TableCell>
                  <TableCell>{PURCHASE_RECEIPT_STATUS_LABELS[entry.toStatus]}</TableCell>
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

      <Dialog open={inspectDialog} onClose={() => setInspectDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Inspeção de recebimento</DialogTitle>
        <DialogContent>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell align="right">Recebida</TableCell>
                <TableCell align="right">Qtd aceita</TableCell>
                <TableCell>Tipo de divergência</TableCell>
                <TableCell>Descrição</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inspectionItems.map((item, idx) => (
                <TableRow key={item.receiptItemId}>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell align="right">{formatQuantity(item.quantityReceived)}</TableCell>
                  <TableCell align="right">
                    <TextField
                      size="small"
                      value={item.quantityAccepted}
                      onChange={(e) =>
                        setInspectionItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, quantityAccepted: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      select
                      sx={{ minWidth: 140 }}
                      value={item.divergenceType}
                      onChange={(e) =>
                        setInspectionItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, divergenceType: e.target.value } : row)),
                        )
                      }
                    >
                      {DIVERGENCE_TYPE_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      fullWidth
                      value={item.divergenceDescription}
                      onChange={(e) =>
                        setInspectionItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, divergenceDescription: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInspectDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void submitInspection()} disabled={busy}>
            Registrar inspeção
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rejeitar recebimento</DialogTitle>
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
          <Button variant="contained" color="warning" onClick={() => void submitReject()} disabled={busy}>
            Confirmar rejeição
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancelar recebimento</DialogTitle>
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
          <Button variant="contained" color="error" onClick={() => void submitCancel()} disabled={busy}>
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
