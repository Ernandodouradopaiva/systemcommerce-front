import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { PurchaseOrderItemPayload } from '@/purchaseOrders/types';
import {
  useCreatePurchaseOrderMutation,
  usePurchaseOrderQuery,
  useUpdatePurchaseOrderMutation,
} from '@/purchaseOrders/usePurchaseOrders';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatMoney } from '@/utils/format';

type Mode = 'create' | 'edit';

type FormItem = {
  key: string;
  productId: string;
  quantityOrdered: string;
  unitCost: string;
  discountAmount: string;
  taxAmount: string;
  description: string;
};

type FormState = {
  destinationStoreId: string;
  warehouseId: string;
  supplierId: string;
  buyerUserId: string;
  expectedDate: string;
  notes: string;
  paymentCondition: string;
  carrierName: string;
  freightModality: string;
  discountAmount: string;
  freightAmount: string;
  taxAmount: string;
  insuranceAmount: string;
  expenseAmount: string;
  approvalThresholdAmount: string;
  allowOverReceipt: boolean;
  items: FormItem[];
};

function emptyItem(): FormItem {
  return {
    key: crypto.randomUUID(),
    productId: '',
    quantityOrdered: '1',
    unitCost: '',
    discountAmount: '0',
    taxAmount: '0',
    description: '',
  };
}

const emptyForm: FormState = {
  destinationStoreId: '',
  warehouseId: '',
  supplierId: '',
  buyerUserId: '',
  expectedDate: '',
  notes: '',
  paymentCondition: '',
  carrierName: '',
  freightModality: '',
  discountAmount: '0',
  freightAmount: '0',
  taxAmount: '0',
  insuranceAmount: '0',
  expenseAmount: '0',
  approvalThresholdAmount: '',
  allowOverReceipt: false,
  items: [emptyItem()],
};

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toItems(items: FormItem[]): PurchaseOrderItemPayload[] {
  return items
    .filter((i) => i.productId.trim())
    .map((i) => ({
      productId: i.productId.trim(),
      quantityOrdered: parseNum(i.quantityOrdered) ?? 0,
      unitCost: parseNum(i.unitCost) ?? 0,
      discountAmount: parseNum(i.discountAmount) ?? 0,
      taxAmount: parseNum(i.taxAmount) ?? 0,
      description: i.description.trim() || null,
    }));
}

export function PurchaseOrderFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const orderQuery = usePurchaseOrderQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreatePurchaseOrderMutation();
  const updateMutation = useUpdatePurchaseOrderMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && orderQuery.data) {
      const o = orderQuery.data;
      setForm({
        destinationStoreId: o.destinationStoreId ?? '',
        warehouseId: o.warehouseId,
        supplierId: o.supplierId,
        buyerUserId: o.buyerUserId ?? '',
        expectedDate: o.expectedDate ?? '',
        notes: o.notes ?? '',
        paymentCondition: o.paymentCondition ?? '',
        carrierName: o.carrierName ?? '',
        freightModality: o.freightModality ?? '',
        discountAmount: String(o.discountAmount ?? '0'),
        freightAmount: String(o.freightAmount ?? '0'),
        taxAmount: String(o.taxAmount ?? '0'),
        insuranceAmount: String(o.insuranceAmount ?? '0'),
        expenseAmount: String(o.expenseAmount ?? '0'),
        approvalThresholdAmount:
          o.approvalThresholdAmount != null ? String(o.approvalThresholdAmount) : '',
        allowOverReceipt: o.allowOverReceipt,
        items:
          o.items.length > 0
            ? o.items.map((item) => ({
                key: item.id,
                productId: item.productId,
                quantityOrdered: String(item.quantityOrdered),
                unitCost: String(item.unitCost),
                discountAmount: String(item.discountAmount ?? '0'),
                taxAmount: String(item.taxAmount ?? '0'),
                description: item.description ?? '',
              }))
            : [emptyItem()],
      });
    }
  }, [mode, orderQuery.data]);

  const updateItem = (key: string, field: keyof FormItem, value: string) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    }));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const items = toItems(form.items);
    if (items.length === 0) {
      setFormError('Inclua ao menos um item com productId.');
      return;
    }
    if (!form.warehouseId.trim() || !form.supplierId.trim()) {
      setFormError('Informe warehouseId e supplierId.');
      return;
    }
    if (mode === 'create' && !currentStoreId) {
      setFormError('Selecione uma loja no contexto antes de criar o pedido.');
      return;
    }

    setSubmitting(true);
    try {
      const common = {
        destinationStoreId: form.destinationStoreId.trim() || null,
        warehouseId: form.warehouseId.trim(),
        supplierId: form.supplierId.trim(),
        buyerUserId: form.buyerUserId.trim() || null,
        expectedDate: form.expectedDate.trim() || null,
        notes: form.notes.trim() || null,
        paymentCondition: form.paymentCondition.trim() || null,
        carrierName: form.carrierName.trim() || null,
        freightModality: form.freightModality.trim() || null,
        discountAmount: parseNum(form.discountAmount) ?? 0,
        freightAmount: parseNum(form.freightAmount) ?? 0,
        taxAmount: parseNum(form.taxAmount) ?? 0,
        insuranceAmount: parseNum(form.insuranceAmount) ?? 0,
        expenseAmount: parseNum(form.expenseAmount) ?? 0,
        allowOverReceipt: form.allowOverReceipt,
        items,
      };
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          storeId: currentStoreId!,
          approvalThresholdAmount: parseNum(form.approvalThresholdAmount),
          ...common,
        });
        showMessage('Pedido de compra criado. Totais calculados pela API.', 'success');
        navigate(`/purchase-orders/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(common);
      showMessage('Pedido de compra atualizado. Totais recalculados pela API.', 'success');
      navigate(`/purchase-orders/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar o pedido de compra.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && orderQuery.isLoading) {
    return <PageLoader label="Carregando pedido de compra..." />;
  }
  if (mode === 'edit' && orderQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o pedido de compra.</Alert>;
  }
  if (mode === 'edit' && orderQuery.data && !orderQuery.data.canEdit) {
    return (
      <Alert severity="warning">
        Este pedido não pode ser editado (status {orderQuery.data.status}).{' '}
        <Button component={RouterLink} to={`/purchase-orders/${id}`} size="small">
          Voltar ao detalhe
        </Button>
      </Alert>
    );
  }

  const apiTotals = mode === 'edit' ? orderQuery.data : null;

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Novo pedido de compra' : 'Editar pedido de compra'}
        </Typography>
        <Typography color="text.secondary">
          Informe IDs de depósito, fornecedor e produtos. Totais são calculados exclusivamente pela
          API.
        </Typography>
      </Stack>

      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}

      <Box component="form" onSubmit={(e) => void onSubmit(e)}>
        <Grid container spacing={2} mb={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Depósito (warehouseId)"
              fullWidth
              required
              value={form.warehouseId}
              onChange={(e) => setForm((prev) => ({ ...prev, warehouseId: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Fornecedor (supplierId)"
              fullWidth
              required
              value={form.supplierId}
              onChange={(e) => setForm((prev) => ({ ...prev, supplierId: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Comprador (buyerUserId)"
              fullWidth
              value={form.buyerUserId}
              onChange={(e) => setForm((prev) => ({ ...prev, buyerUserId: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Previsão de entrega"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.expectedDate}
              onChange={(e) => setForm((prev) => ({ ...prev, expectedDate: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Loja destino (destinationStoreId)"
              fullWidth
              value={form.destinationStoreId}
              onChange={(e) => setForm((prev) => ({ ...prev, destinationStoreId: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Condição de pagamento"
              fullWidth
              value={form.paymentCondition}
              onChange={(e) => setForm((prev) => ({ ...prev, paymentCondition: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Transportadora"
              fullWidth
              value={form.carrierName}
              onChange={(e) => setForm((prev) => ({ ...prev, carrierName: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Modalidade de frete"
              fullWidth
              value={form.freightModality}
              onChange={(e) => setForm((prev) => ({ ...prev, freightModality: e.target.value }))}
            />
          </Grid>
          {mode === 'create' ? (
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Limite p/ aprovação (approvalThresholdAmount)"
                fullWidth
                value={form.approvalThresholdAmount}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, approvalThresholdAmount: e.target.value }))
                }
              />
            </Grid>
          ) : null}
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Desconto (informado)"
              fullWidth
              value={form.discountAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, discountAmount: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Frete (informado)"
              fullWidth
              value={form.freightAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, freightAmount: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Impostos (informado)"
              fullWidth
              value={form.taxAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, taxAmount: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Seguro (informado)"
              fullWidth
              value={form.insuranceAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, insuranceAmount: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Despesas (informado)"
              fullWidth
              value={form.expenseAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, expenseAmount: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }} display="flex" alignItems="center">
            <FormControlLabel
              control={
                <Switch
                  checked={form.allowOverReceipt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, allowOverReceipt: e.target.checked }))
                  }
                />
              }
              label="Permitir recebimento acima do pedido"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Observações"
              fullWidth
              multiline
              minRows={2}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </Grid>
        </Grid>

        <Typography variant="h6" gutterBottom>
          Itens
        </Typography>
        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>Produto (ID)</TableCell>
              <TableCell>Qtd pedida</TableCell>
              <TableCell>Custo unit.</TableCell>
              <TableCell>Desconto</TableCell>
              <TableCell>Imposto</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell width={48} />
            </TableRow>
          </TableHead>
          <TableBody>
            {form.items.map((item) => (
              <TableRow key={item.key}>
                <TableCell>
                  <TextField
                    size="small"
                    fullWidth
                    value={item.productId}
                    onChange={(e) => updateItem(item.key, 'productId', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.quantityOrdered}
                    onChange={(e) => updateItem(item.key, 'quantityOrdered', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.unitCost}
                    onChange={(e) => updateItem(item.key, 'unitCost', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.discountAmount}
                    onChange={(e) => updateItem(item.key, 'discountAmount', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.taxAmount}
                    onChange={(e) => updateItem(item.key, 'taxAmount', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    fullWidth
                    value={item.description}
                    onChange={(e) => updateItem(item.key, 'description', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    aria-label="Remover item"
                    disabled={form.items.length <= 1}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        items: prev.items.filter((i) => i.key !== item.key),
                      }))
                    }
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Button
          variant="outlined"
          sx={{ mb: 2 }}
          onClick={() => setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }))}
        >
          Adicionar item
        </Button>

        {apiTotals ? (
          <Stack spacing={0.5} alignItems="flex-end" mb={2}>
            <Typography color="text.secondary">
              Subtotal (API): {formatMoney(apiTotals.subtotalAmount)}
            </Typography>
            <Typography color="text.secondary">
              Total (API): {formatMoney(apiTotals.totalAmount)}
            </Typography>
          </Stack>
        ) : null}

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar'}
          </Button>
          <Button component={RouterLink} to={mode === 'edit' ? `/purchase-orders/${id}` : '/purchase-orders'}>
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

export function PurchaseOrderCreatePage() {
  return <PurchaseOrderFormPage mode="create" />;
}

export function PurchaseOrderEditPage() {
  return <PurchaseOrderFormPage mode="edit" />;
}
