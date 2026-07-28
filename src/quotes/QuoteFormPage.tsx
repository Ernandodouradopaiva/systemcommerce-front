import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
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
import type { QuoteItemPayload } from '@/quotes/types';
import {
  useCreateQuoteMutation,
  useQuoteQuery,
  useUpdateQuoteMutation,
} from '@/quotes/useQuotes';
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

const QUOTE_CHANNELS = [
  { value: '', label: 'Não informado' },
  { value: 'ERP', label: 'ERP' },
  { value: 'POS', label: 'PDV' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'WHOLESALE', label: 'Atacado' },
  { value: 'OTHER', label: 'Outro' },
];

type FormState = {
  customerId: string;
  sellerId: string;
  sellerProfileId: string;
  priceTableId: string;
  channel: string;
  paymentCondition: string;
  carrierName: string;
  expectedDeliveryDate: string;
  validityDays: string;
  validUntil: string;
  notes: string;
  reserveStock: boolean;
  discountAmount: string;
  freightAmount: string;
  surchargeAmount: string;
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
  customerId: '',
  sellerId: '',
  sellerProfileId: '',
  priceTableId: '',
  channel: '',
  paymentCondition: '',
  carrierName: '',
  expectedDeliveryDate: '',
  validityDays: '',
  validUntil: '',
  notes: '',
  reserveStock: false,
  discountAmount: '0',
  freightAmount: '0',
  surchargeAmount: '0',
  items: [emptyItem()],
};

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toItems(items: FormItem[]): QuoteItemPayload[] {
  return items
    .filter((i) => i.productId.trim())
    .map((i) => ({
      productId: i.productId.trim(),
      quantity: parseNum(i.quantity) ?? 0,
      unitPrice: parseNum(i.unitPrice),
      discountAmount: parseNum(i.discountAmount) ?? 0,
    }));
}

export function QuoteFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [changeNotes, setChangeNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const quoteQuery = useQuoteQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreateQuoteMutation();
  const updateMutation = useUpdateQuoteMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && quoteQuery.data) {
      const q = quoteQuery.data;
      setForm({
        customerId: q.customerId ?? '',
        sellerId: q.sellerId ?? '',
        sellerProfileId: q.sellerProfileId ?? '',
        priceTableId: q.priceTableId ?? '',
        channel: q.channel ?? '',
        paymentCondition: q.paymentCondition ?? '',
        carrierName: q.carrierName ?? '',
        expectedDeliveryDate: q.expectedDeliveryDate ?? '',
        validityDays: q.validityDays != null ? String(q.validityDays) : '',
        validUntil: q.validUntil ?? '',
        notes: q.notes ?? '',
        reserveStock: q.reserveStock,
        discountAmount: String(q.discountAmount ?? '0'),
        freightAmount: String(q.freightAmount ?? '0'),
        surchargeAmount: String(q.surchargeAmount ?? '0'),
        items:
          q.items.length > 0
            ? q.items.map((item) => ({
                key: item.id,
                productId: item.productId,
                quantity: String(item.quantity),
                unitPrice: String(item.unitPrice),
                discountAmount: String(item.discountAmount ?? '0'),
              }))
            : [emptyItem()],
      });
    }
  }, [mode, quoteQuery.data]);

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
      setFormError('Selecione uma loja no contexto antes de criar o orçamento.');
      return;
    }

    setSubmitting(true);
    try {
      const common = {
        customerId: form.customerId.trim() || null,
        sellerId: form.sellerId.trim() || null,
        sellerProfileId: form.sellerProfileId.trim() || null,
        priceTableId: form.priceTableId.trim() || null,
        channel: form.channel || null,
        paymentCondition: form.paymentCondition.trim() || null,
        carrierName: form.carrierName.trim() || null,
        expectedDeliveryDate: form.expectedDeliveryDate || null,
        validityDays: form.validityDays.trim() ? Number(form.validityDays) : null,
        validUntil: form.validUntil || null,
        notes: form.notes.trim() || null,
        reserveStock: form.reserveStock,
        discountAmount: parseNum(form.discountAmount) ?? 0,
        freightAmount: parseNum(form.freightAmount) ?? 0,
        surchargeAmount: parseNum(form.surchargeAmount) ?? 0,
        items,
      };
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          storeId: currentStoreId!,
          ...common,
        });
        showMessage('Orçamento criado. Totais calculados pela API.', 'success');
        navigate(`/quotes/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync({
        ...common,
        changeNotes: changeNotes.trim() || null,
      });
      showMessage('Orçamento atualizado. Uma nova revisão foi registrada pela API.', 'success');
      navigate(`/quotes/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar o orçamento.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && quoteQuery.isLoading) {
    return <PageLoader label="Carregando orçamento..." />;
  }
  if (mode === 'edit' && quoteQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o orçamento.</Alert>;
  }

  const apiTotals = mode === 'edit' ? quoteQuery.data : null;

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Novo orçamento' : 'Editar orçamento'}
        </Typography>
        <Alert severity="info">
          Totais oficiais (subtotal, desconto, frete e total) são calculados apenas pela API após
          salvar. O formulário não recalcula valores comerciais.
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
                helperText="Opcional — UUID do cliente"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID do vendedor"
                fullWidth
                value={form.sellerId}
                onChange={(e) => setForm((p) => ({ ...p, sellerId: e.target.value }))}
                helperText="Opcional — UUID do vendedor"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Validade"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.validUntil}
                onChange={(e) => setForm((p) => ({ ...p, validUntil: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Validade (dias)"
                type="number"
                fullWidth
                value={form.validityDays}
                onChange={(e) => setForm((p) => ({ ...p, validityDays: e.target.value }))}
                helperText="Prazo de validade em dias, alternativo à data"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="quote-channel-label">Canal</InputLabel>
                <Select
                  labelId="quote-channel-label"
                  label="Canal"
                  value={form.channel}
                  onChange={(e) => setForm((p) => ({ ...p, channel: e.target.value }))}
                >
                  {QUOTE_CHANNELS.map((c) => (
                    <MenuItem key={c.value} value={c.value}>
                      {c.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID da tabela de preço"
                fullWidth
                value={form.priceTableId}
                onChange={(e) => setForm((p) => ({ ...p, priceTableId: e.target.value }))}
                helperText="Opcional — UUID da tabela de preço"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="ID do perfil de vendedor"
                fullWidth
                value={form.sellerProfileId}
                onChange={(e) => setForm((p) => ({ ...p, sellerProfileId: e.target.value }))}
                helperText="Opcional — UUID do perfil de vendedor"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Condição de pagamento"
                fullWidth
                value={form.paymentCondition}
                onChange={(e) => setForm((p) => ({ ...p, paymentCondition: e.target.value }))}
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
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Previsão de entrega"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.expectedDeliveryDate}
                onChange={(e) => setForm((p) => ({ ...p, expectedDeliveryDate: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Desconto (enviado à API)"
                fullWidth
                value={form.discountAmount}
                onChange={(e) => setForm((p) => ({ ...p, discountAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Frete (enviado à API)"
                fullWidth
                value={form.freightAmount}
                onChange={(e) => setForm((p) => ({ ...p, freightAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Acréscimo (enviado à API)"
                fullWidth
                value={form.surchargeAmount}
                onChange={(e) => setForm((p) => ({ ...p, surchargeAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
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
            {mode === 'edit' ? (
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Motivo da alteração (registrado na revisão)"
                  fullWidth
                  multiline
                  minRows={2}
                  value={changeNotes}
                  onChange={(e) => setChangeNotes(e.target.value)}
                  helperText="Opcional — descreva o motivo desta revisão do orçamento"
                />
              </Grid>
            ) : null}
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
            <Button component={RouterLink} to={mode === 'edit' && id ? `/quotes/${id}` : '/quotes'}>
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

export function QuoteCreatePage() {
  return <QuoteFormPage mode="create" />;
}

export function QuoteEditPage() {
  return <QuoteFormPage mode="edit" />;
}
