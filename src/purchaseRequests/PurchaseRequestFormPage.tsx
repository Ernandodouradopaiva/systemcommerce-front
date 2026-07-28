import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Alert,
  Box,
  Button,
  Grid,
  IconButton,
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
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  PURCHASE_REQUEST_PRIORITY_LABELS,
  type PurchaseRequestItemPayload,
  type PurchaseRequestPriority,
} from '@/purchaseRequests/types';
import {
  useCreatePurchaseRequestMutation,
  usePurchaseRequestQuery,
  useUpdatePurchaseRequestMutation,
} from '@/purchaseRequests/usePurchaseRequests';
import { useCurrentStore } from '@/storeContext/StoreContext';

type Mode = 'create' | 'edit';

type FormItem = {
  key: string;
  productId: string;
  description: string;
  quantityRequested: string;
  unit: string;
  currentStockInfo: string;
  minimumStock: string;
  justification: string;
  suggestedSupplierId: string;
};

type FormState = {
  warehouseId: string;
  requestingSector: string;
  requesterUserId: string;
  buyerUserId: string;
  priority: PurchaseRequestPriority;
  desiredDate: string;
  justification: string;
  notes: string;
  items: FormItem[];
};

function emptyItem(): FormItem {
  return {
    key: crypto.randomUUID(),
    productId: '',
    description: '',
    quantityRequested: '1',
    unit: '',
    currentStockInfo: '',
    minimumStock: '',
    justification: '',
    suggestedSupplierId: '',
  };
}

const emptyForm: FormState = {
  warehouseId: '',
  requestingSector: '',
  requesterUserId: '',
  buyerUserId: '',
  priority: 'NORMAL',
  desiredDate: '',
  justification: '',
  notes: '',
  items: [emptyItem()],
};

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toItems(items: FormItem[]): PurchaseRequestItemPayload[] {
  return items
    .filter((i) => i.description.trim())
    .map((i) => ({
      productId: i.productId.trim() || null,
      description: i.description.trim(),
      quantityRequested: parseNum(i.quantityRequested) ?? 0,
      unit: i.unit.trim() || null,
      currentStockInfo: parseNum(i.currentStockInfo),
      minimumStock: parseNum(i.minimumStock),
      justification: i.justification.trim() || null,
      suggestedSupplierId: i.suggestedSupplierId.trim() || null,
    }));
}

export function PurchaseRequestFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requestQuery = usePurchaseRequestQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreatePurchaseRequestMutation();
  const updateMutation = useUpdatePurchaseRequestMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && requestQuery.data) {
      const r = requestQuery.data;
      setForm({
        warehouseId: r.warehouseId ?? '',
        requestingSector: r.requestingSector ?? '',
        requesterUserId: r.requesterUserId ?? '',
        buyerUserId: r.buyerUserId ?? '',
        priority: r.priority,
        desiredDate: r.desiredDate ?? '',
        justification: r.justification ?? '',
        notes: r.notes ?? '',
        items:
          r.items.length > 0
            ? r.items.map((item) => ({
                key: item.id,
                productId: item.productId ?? '',
                description: item.description,
                quantityRequested: String(item.quantityRequested),
                unit: item.unit ?? '',
                currentStockInfo: item.currentStockInfo != null ? String(item.currentStockInfo) : '',
                minimumStock: item.minimumStock != null ? String(item.minimumStock) : '',
                justification: item.justification ?? '',
                suggestedSupplierId: item.suggestedSupplierId ?? '',
              }))
            : [emptyItem()],
      });
    }
  }, [mode, requestQuery.data]);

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
      setFormError('Inclua ao menos um item com descrição.');
      return;
    }
    if (mode === 'create' && !currentStoreId) {
      setFormError('Selecione uma loja no contexto antes de criar a solicitação.');
      return;
    }

    setSubmitting(true);
    try {
      const common = {
        warehouseId: form.warehouseId.trim() || null,
        requestingSector: form.requestingSector.trim() || null,
        requesterUserId: form.requesterUserId.trim() || null,
        buyerUserId: form.buyerUserId.trim() || null,
        priority: form.priority,
        desiredDate: form.desiredDate.trim() || null,
        justification: form.justification.trim() || null,
        notes: form.notes.trim() || null,
        items,
      };
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          storeId: currentStoreId!,
          ...common,
        });
        showMessage('Solicitação de compra criada em rascunho.', 'success');
        navigate(`/purchase-requests/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(common);
      showMessage('Solicitação de compra atualizada.', 'success');
      navigate(`/purchase-requests/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar a solicitação de compra.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && requestQuery.isLoading) {
    return <PageLoader label="Carregando solicitação de compra..." />;
  }
  if (mode === 'edit' && requestQuery.isError) {
    return <Alert severity="error">Não foi possível carregar a solicitação de compra.</Alert>;
  }
  if (mode === 'edit' && requestQuery.data && !requestQuery.data.canEdit) {
    return (
      <Alert severity="warning">
        Esta solicitação não pode ser editada (status {requestQuery.data.status}).{' '}
        <Button component={RouterLink} to={`/purchase-requests/${id}`} size="small">
          Voltar ao detalhe
        </Button>
      </Alert>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Nova solicitação de compra' : 'Editar solicitação de compra'}
        </Typography>
        <Typography color="text.secondary">
          Registro em rascunho. Aprovação, saldo e conversão são decididos pela API.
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
              value={form.warehouseId}
              onChange={(e) => setForm((prev) => ({ ...prev, warehouseId: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Setor solicitante"
              fullWidth
              value={form.requestingSector}
              onChange={(e) => setForm((prev) => ({ ...prev, requestingSector: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              select
              label="Prioridade"
              fullWidth
              value={form.priority}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, priority: e.target.value as PurchaseRequestPriority }))
              }
            >
              {(Object.keys(PURCHASE_REQUEST_PRIORITY_LABELS) as PurchaseRequestPriority[]).map((p) => (
                <MenuItem key={p} value={p}>
                  {PURCHASE_REQUEST_PRIORITY_LABELS[p]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Solicitante (requesterUserId)"
              fullWidth
              value={form.requesterUserId}
              onChange={(e) => setForm((prev) => ({ ...prev, requesterUserId: e.target.value }))}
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
              label="Data desejada"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.desiredDate}
              onChange={(e) => setForm((prev) => ({ ...prev, desiredDate: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Justificativa"
              fullWidth
              multiline
              minRows={2}
              value={form.justification}
              onChange={(e) => setForm((prev) => ({ ...prev, justification: e.target.value }))}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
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
              <TableCell>Produto (ID, opcional)</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell>Qtd solicitada</TableCell>
              <TableCell>Unidade</TableCell>
              <TableCell>Estoque atual</TableCell>
              <TableCell>Estoque mínimo</TableCell>
              <TableCell>Fornecedor sugerido</TableCell>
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
                    fullWidth
                    value={item.description}
                    onChange={(e) => updateItem(item.key, 'description', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.quantityRequested}
                    onChange={(e) => updateItem(item.key, 'quantityRequested', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.unit}
                    onChange={(e) => updateItem(item.key, 'unit', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.currentStockInfo}
                    onChange={(e) => updateItem(item.key, 'currentStockInfo', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.minimumStock}
                    onChange={(e) => updateItem(item.key, 'minimumStock', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    fullWidth
                    value={item.suggestedSupplierId}
                    onChange={(e) => updateItem(item.key, 'suggestedSupplierId', e.target.value)}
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

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar'}
          </Button>
          <Button
            component={RouterLink}
            to={mode === 'edit' ? `/purchase-requests/${id}` : '/purchase-requests'}
          >
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

export function PurchaseRequestCreatePage() {
  return <PurchaseRequestFormPage mode="create" />;
}

export function PurchaseRequestEditPage() {
  return <PurchaseRequestFormPage mode="edit" />;
}
