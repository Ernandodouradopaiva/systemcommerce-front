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
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { usePurchaseOrderQuery } from '@/purchaseOrders/usePurchaseOrders';
import type { GoodsReceiptItemPayload } from '@/purchaseReceipts/types';
import { useCreateDraftPurchaseReceiptMutation } from '@/purchaseReceipts/usePurchaseReceipts';
import { formatQuantity } from '@/utils/format';

type ReceiptItemForm = {
  purchaseOrderItemId: string;
  productName: string;
  quantityOrdered: number | string;
  quantityAlreadyReceived: number | string;
  quantityReceivedInput: string;
  quantityRejectedInput: string;
  batchCode: string;
  expiryDate: string;
  serialNumber: string;
  destinationLocation: string;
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

export function PurchaseReceiptDraftFormPage() {
  const { id: purchaseOrderId } = useParams();
  const navigate = useNavigate();
  const { showMessage, showError } = useGlobalError();
  const orderQuery = usePurchaseOrderQuery(purchaseOrderId);
  const createDraftMutation = useCreateDraftPurchaseReceiptMutation();

  const [receiptDate, setReceiptDate] = useState(todayIsoDate());
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceSeries, setInvoiceSeries] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [invoiceIssuedAt, setInvoiceIssuedAt] = useState('');
  const [carrierName, setCarrierName] = useState('');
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
        quantityAlreadyReceived: item.quantityReceived,
        quantityReceivedInput: '',
        quantityRejectedInput: '0',
        batchCode: '',
        expiryDate: '',
        serialNumber: '',
        destinationLocation: '',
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

  const updateItem = (purchaseOrderItemId: string, field: keyof ReceiptItemForm, value: string) => {
    setItems((prev) =>
      prev.map((row) => (row.purchaseOrderItemId === purchaseOrderItemId ? { ...row, [field]: value } : row)),
    );
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!purchaseOrderId) return;

    const payloadItems: GoodsReceiptItemPayload[] = pendingSummary
      .map((item) => ({
        purchaseOrderItemId: item.purchaseOrderItemId,
        quantityReceived: parseNum(item.quantityReceivedInput),
        quantityRejected: parseNum(item.quantityRejectedInput),
        batchCode: item.batchCode.trim() || null,
        expiryDate: item.expiryDate.trim() || null,
        serialNumber: item.serialNumber.trim() || null,
        destinationLocation: item.destinationLocation.trim() || null,
      }))
      .filter((item) => item.quantityReceived > 0 || (item.quantityRejected ?? 0) > 0);

    if (payloadItems.length === 0) {
      setFormError('Informe quantidade recebida ou recusada em ao menos um item.');
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await createDraftMutation.mutateAsync({
        purchaseOrderId,
        receiptDate,
        invoiceNumber: invoiceNumber.trim() || null,
        invoiceSeries: invoiceSeries.trim() || null,
        accessKey: accessKey.trim() || null,
        invoiceIssuedAt: invoiceIssuedAt.trim() || null,
        carrierName: carrierName.trim() || null,
        notes: notes.trim() || null,
        items: payloadItems,
      });
      showMessage('Rascunho de recebimento criado. Prossiga com inspeção, aceite e postagem.', 'success');
      navigate(`/purchase-receipts/${receipt.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível criar o rascunho de recebimento.');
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
        <Typography variant="h4">Novo recebimento (rascunho)</Typography>
        <Typography color="text.secondary">
          Etapa 1 de 4: rascunho → inspeção → aceite → postagem no estoque. Cada etapa é validada pela
          API.
        </Typography>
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
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Nota fiscal (NF)"
            fullWidth
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Série da NF"
            fullWidth
            value={invoiceSeries}
            onChange={(e) => setInvoiceSeries(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Data de emissão da NF"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={invoiceIssuedAt}
            onChange={(e) => setInvoiceIssuedAt(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Transportadora"
            fullWidth
            value={carrierName}
            onChange={(e) => setCarrierName(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Chave de acesso da NF"
            fullWidth
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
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
              <TableCell>Nº série</TableCell>
              <TableCell>Local destino</TableCell>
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
                      updateItem(item.purchaseOrderItemId, 'quantityReceivedInput', e.target.value)
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <TextField
                    size="small"
                    inputProps={{ style: { textAlign: 'right' } }}
                    value={item.quantityRejectedInput}
                    onChange={(e) =>
                      updateItem(item.purchaseOrderItemId, 'quantityRejectedInput', e.target.value)
                    }
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.batchCode}
                    onChange={(e) => updateItem(item.purchaseOrderItemId, 'batchCode', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={item.expiryDate}
                    onChange={(e) => updateItem(item.purchaseOrderItemId, 'expiryDate', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.serialNumber}
                    onChange={(e) =>
                      updateItem(item.purchaseOrderItemId, 'serialNumber', e.target.value)
                    }
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.destinationLocation}
                    onChange={(e) =>
                      updateItem(item.purchaseOrderItemId, 'destinationLocation', e.target.value)
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar rascunho'}
          </Button>
          <Button component={RouterLink} to={`/purchase-orders/${purchaseOrderId}`}>
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}
