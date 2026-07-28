import {
  Alert,
  Box,
  Button,
  Grid,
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
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PERMISSIONS } from '@/types/permissions';
import type { PurchaseReceiptItemPayload } from '@/purchaseReceipts/types';
import { useCreateAndConfirmPurchaseReceiptMutation } from '@/purchaseReceipts/usePurchaseReceipts';
import { usePurchaseOrderQuery } from '@/purchaseOrders/usePurchaseOrders';
import { formatQuantity } from '@/utils/format';

type ReceiptItemForm = {
  purchaseOrderItemId: string;
  productName: string;
  quantityOrdered: number | string;
  quantityReceived: number | string;
  quantityAlreadyReceived: number | string;
  quantityReceivedInput: string;
  quantityRejectedInput: string;
  batchCode: string;
  expiryDate: string;
};

function parseNum(value: string): number {
  const t = value.trim();
  if (!t) return 0;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PurchaseReceiptFormPage() {
  const { id: purchaseOrderId } = useParams();
  const navigate = useNavigate();
  const { showMessage, showError } = useGlobalError();
  const orderQuery = usePurchaseOrderQuery(purchaseOrderId);
  const createMutation = useCreateAndConfirmPurchaseReceiptMutation();

  const [receiptDate, setReceiptDate] = useState(todayIsoDate());
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<ReceiptItemForm[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const order = orderQuery.data;

  useEffect(() => {
    if (!order) return;
    setItems(
      order.items.map((item) => ({
        purchaseOrderItemId: item.id,
        productName: item.productName,
        quantityOrdered: item.quantityOrdered,
        quantityReceived: item.quantityReceived,
        quantityAlreadyReceived: item.quantityReceived,
        quantityReceivedInput: '',
        quantityRejectedInput: '0',
        batchCode: '',
        expiryDate: '',
      })),
    );
  }, [order]);

  const pendingSummary = useMemo(
    () =>
      items.map((item) => {
        const ordered = parseNum(String(item.quantityOrdered));
        const already = parseNum(String(item.quantityAlreadyReceived));
        const pending = Math.max(ordered - already, 0);
        return { ...item, pending };
      }),
    [items],
  );

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!purchaseOrderId) return;

    const payloadItems: PurchaseReceiptItemPayload[] = pendingSummary
      .map((item) => ({
        purchaseOrderItemId: item.purchaseOrderItemId,
        quantityReceived: parseNum(item.quantityReceivedInput),
        quantityRejected: parseNum(item.quantityRejectedInput),
        batchCode: item.batchCode.trim() || null,
        expiryDate: item.expiryDate.trim() || null,
      }))
      .filter((item) => item.quantityReceived > 0 || item.quantityRejected > 0);

    if (payloadItems.length === 0) {
      setFormError('Informe quantidade recebida ou recusada em ao menos um item.');
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await createMutation.mutateAsync({
        purchaseOrderId,
        receiptDate,
        invoiceNumber: invoiceNumber.trim() || null,
        notes: notes.trim() || null,
        items: payloadItems,
      });
      showMessage('Recebimento registrado, aceito e postado no estoque pela API.', 'success');
      navigate(`/purchase-orders/${receipt.purchaseOrderId}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível registrar o recebimento.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderQuery.isLoading) {
    return <PageLoader label="Carregando pedido..." />;
  }
  if (orderQuery.isError || !order) {
    return <Alert severity="error">Pedido de compra não encontrado.</Alert>;
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={1} mb={2}>
        <Typography variant="h4">Receber mercadoria (atalho rápido)</Typography>
        <Typography color="text.secondary">
          Cria, aceita e posta o recebimento no estoque em uma única chamada. Estoque e status do
          pedido são atualizados exclusivamente pela API.
        </Typography>
        <CanAccess permission={PERMISSIONS.PURCHASE_RECEIPT_CREATE}>
          <Button
            component={RouterLink}
            to={`/purchase-orders/${purchaseOrderId}/receive/draft`}
            size="small"
            sx={{ alignSelf: 'flex-start' }}
          >
            Preferir fluxo com inspeção (rascunho → inspeção → aceite → postagem)
          </Button>
        </CanAccess>
      </Stack>

      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}

      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField label="Pedido" fullWidth value={order.orderNumber} disabled />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField label="Fornecedor" fullWidth value={order.supplierName} disabled />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField label="Depósito" fullWidth value={order.warehouseCode} disabled />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Data do recebimento"
            type="date"
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
            value={receiptDate}
            onChange={(e) => setReceiptDate(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Nota fiscal (NF)"
            fullWidth
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <TextField
            label="Observações"
            fullWidth
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Grid>
      </Grid>

      <Box component="form" onSubmit={(e) => void onSubmit(e)}>
        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>Produto</TableCell>
              <TableCell align="right">Pedida</TableCell>
              <TableCell align="right">Já recebida</TableCell>
              <TableCell align="right">Pendente</TableCell>
              <TableCell align="right">Qtd recebida</TableCell>
              <TableCell align="right">Qtd recusada</TableCell>
              <TableCell>Lote</TableCell>
              <TableCell>Validade</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pendingSummary.map((item) => (
              <TableRow key={item.purchaseOrderItemId}>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityOrdered)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityAlreadyReceived)}</TableCell>
                <TableCell align="right">{formatQuantity(item.pending)}</TableCell>
                <TableCell align="right">
                  <TextField
                    size="small"
                    inputProps={{ style: { textAlign: 'right' } }}
                    value={item.quantityReceivedInput}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.purchaseOrderItemId === item.purchaseOrderItemId
                            ? { ...row, quantityReceivedInput: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <TextField
                    size="small"
                    inputProps={{ style: { textAlign: 'right' } }}
                    value={item.quantityRejectedInput}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.purchaseOrderItemId === item.purchaseOrderItemId
                            ? { ...row, quantityRejectedInput: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.batchCode}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.purchaseOrderItemId === item.purchaseOrderItemId
                            ? { ...row, batchCode: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={item.expiryDate}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.purchaseOrderItemId === item.purchaseOrderItemId
                            ? { ...row, expiryDate: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Registrando...' : 'Confirmar recebimento'}
          </Button>
          <Button component={RouterLink} to={`/purchase-orders/${purchaseOrderId}`}>
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}
