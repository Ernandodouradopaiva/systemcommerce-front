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
import type { SalesOrderItemPayload } from '@/salesOrders/types';
import {
  useCreateSalesOrderMutation,
  useSalesOrderQuery,
  useUpdateSalesOrderMutation,
} from '@/salesOrders/useSalesOrders';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatMoney } from '@/utils/format';

type Mode = 'create' | 'edit';

type FormItem = {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
};

type FormState = {
  warehouseId: string;
  customerId: string;
  sellerId: string;
  carrierName: string;
  notes: string;
  reserveStock: boolean;
  discountAmount: string;
  freightAmount: string;
  items: FormItem[];
};

function emptyItem(): FormItem {
  return {
    key: crypto.randomUUID(),
    productId: '',
    quantity: '1',
    unitPrice: '',
    discountAmount: '0',
  };
}

const emptyForm: FormState = {
  warehouseId: '',
  customerId: '',
  sellerId: '',
  carrierName: '',
  notes: '',
  reserveStock: false,
  discountAmount: '0',
  freightAmount: '0',
  items: [emptyItem()],
};

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toItems(items: FormItem[]): SalesOrderItemPayload[] {
  return items
    .filter((i) => i.productId.trim())
    .map((i) => ({
      productId: i.productId.trim(),
      quantity: parseNum(i.quantity) ?? 0,
      unitPrice: parseNum(i.unitPrice),
      discountAmount: parseNum(i.discountAmount) ?? 0,
    }));
}

export function SalesOrderFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const orderQuery = useSalesOrderQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreateSalesOrderMutation();
  const updateMutation = useUpdateSalesOrderMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && orderQuery.data) {
      const o = orderQuery.data;
      setForm({
        warehouseId: o.warehouseId ?? '',
        customerId: o.customerId ?? '',
        sellerId: o.sellerId ?? '',
        carrierName: o.carrierName ?? '',
        notes: o.notes ?? '',
        reserveStock: o.reserveStock,
        discountAmount: String(o.discountAmount ?? '0'),
        freightAmount: String(o.freightAmount ?? '0'),
        items:
          o.items.length > 0
            ? o.items.map((item) => ({
                key: item.id,
                productId: item.productId,
                quantity: String(item.quantity),
                unitPrice: String(item.unitPrice),
                discountAmount: String(item.discountAmount ?? '0'),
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
    if (mode === 'create' && !currentStoreId) {
      setFormError('Selecione uma loja no contexto antes de criar o pedido.');
      return;
    }

    setSubmitting(true);
    try {
      const common = {
        warehouseId: form.warehouseId.trim() || null,
        customerId: form.customerId.trim() || null,
        sellerId: form.sellerId.trim() || null,
        carrierName: form.carrierName.trim() || null,
        notes: form.notes.trim() || null,
        reserveStock: form.reserveStock,
        discountAmount: parseNum(form.discountAmount) ?? 0,
        freightAmount: parseNum(form.freightAmount) ?? 0,
        items,
      };
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          storeId: currentStoreId!,
          ...common,
        });
        showMessage('Pedido criado. Totais calculados pela API.', 'success');
        navigate(`/sales-orders/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(common);
      showMessage('Pedido atualizado. Totais recalculados pela API.', 'success');
      navigate(`/sales-orders/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar o pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && orderQuery.isLoading) {
    return <PageLoader label="Carregando pedido..." />;
  }
  if (mode === 'edit' && orderQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o pedido.</Alert>;
  }

  const apiTotals = mode === 'edit' ? orderQuery.data : null;

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Novo pedido de venda' : 'Editar pedido de venda'}
        </Typography>
        <Alert severity="info">
          Totais oficiais são calculados apenas pela API após salvar. O formulário não recalcula
          valores comerciais.
        </Alert>
      </Stack>

      <Box component="form" onSubmit={(e) => void onSubmit(e)} noValidate>
        <Stack spacing={3}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID do cliente"
                fullWidth
                value={form.customerId}
                onChange={(e) => setForm((p) => ({ ...p, customerId: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID do vendedor"
                fullWidth
                value={form.sellerId}
                onChange={(e) => setForm((p) => ({ ...p, sellerId: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID do depósito"
                fullWidth
                value={form.warehouseId}
                onChange={(e) => setForm((p) => ({ ...p, warehouseId: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Transportadora"
                fullWidth
                value={form.carrierName}
                onChange={(e) => setForm((p) => ({ ...p, carrierName: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                label="Desconto (enviado à API)"
                fullWidth
                value={form.discountAmount}
                onChange={(e) => setForm((p) => ({ ...p, discountAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                label="Frete (enviado à API)"
                fullWidth
                value={form.freightAmount}
                onChange={(e) => setForm((p) => ({ ...p, freightAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.reserveStock}
                    onChange={(e) => setForm((p) => ({ ...p, reserveStock: e.target.checked }))}
                  />
                }
                label="Reservar estoque"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Observações"
                fullWidth
                multiline
                minRows={2}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </Grid>
          </Grid>

          <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">Itens</Typography>
              <Button
                size="small"
                onClick={() => setForm((p) => ({ ...p, items: [...p.items, emptyItem()] }))}
              >
                Adicionar item
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID do produto</TableCell>
                  <TableCell width={120}>Qtd</TableCell>
                  <TableCell width={140}>Preço unit.</TableCell>
                  <TableCell width={140}>Desconto</TableCell>
                  <TableCell width={56} />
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
                        required
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.quantity}
                        onChange={(e) => updateItem(item.key, 'quantity', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.key, 'unitPrice', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.discountAmount}
                        onChange={(e) => updateItem(item.key, 'discountAmount', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        aria-label="Remover item"
                        disabled={form.items.length <= 1}
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            items: p.items.filter((i) => i.key !== item.key),
                          }))
                        }
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>

          {apiTotals ? (
            <Alert severity="success">
              Totais atuais da API — Subtotal: {formatMoney(apiTotals.subtotalAmount)} · Desconto:{' '}
              {formatMoney(apiTotals.discountAmount)} · Frete:{' '}
              {formatMoney(apiTotals.freightAmount)} · Total:{' '}
              {formatMoney(apiTotals.totalAmount)}
            </Alert>
          ) : null}

          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
              component={RouterLink}
              to={mode === 'edit' && id ? `/sales-orders/${id}` : '/sales-orders'}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {mode === 'create' ? 'Salvar' : 'Atualizar'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}

export function SalesOrderCreatePage() {
  return <SalesOrderFormPage mode="create" />;
}

export function SalesOrderEditPage() {
  return <SalesOrderFormPage mode="edit" />;
}
