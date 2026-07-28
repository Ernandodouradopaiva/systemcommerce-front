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
  SUPPLIER_RETURN_ORIGIN_TYPE_LABELS,
  SUPPLIER_RETURN_REASON_LABELS,
  type SupplierReturnItemPayload,
  type SupplierReturnOriginType,
  type SupplierReturnReason,
} from '@/supplierReturns/types';
import {
  useCreateSupplierReturnMutation,
  useSupplierReturnQuery,
  useUpdateSupplierReturnMutation,
} from '@/supplierReturns/useSupplierReturns';
import { useCurrentStore } from '@/storeContext/StoreContext';

type Mode = 'create' | 'edit';

type FormItem = {
  key: string;
  productId: string;
  purchaseOrderItemId: string;
  purchaseReceiptItemId: string;
  quantity: string;
  unitCost: string;
  batchCode: string;
  expiryDate: string;
  serialNumber: string;
  notes: string;
};

function emptyItem(): FormItem {
  return {
    key: crypto.randomUUID(),
    productId: '',
    purchaseOrderItemId: '',
    purchaseReceiptItemId: '',
    quantity: '1',
    unitCost: '',
    batchCode: '',
    expiryDate: '',
    serialNumber: '',
    notes: '',
  };
}

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toItems(items: FormItem[]): SupplierReturnItemPayload[] {
  return items
    .filter((i) => i.productId.trim())
    .map((i) => ({
      productId: i.productId.trim(),
      purchaseOrderItemId: i.purchaseOrderItemId.trim() || null,
      purchaseReceiptItemId: i.purchaseReceiptItemId.trim() || null,
      quantity: parseNum(i.quantity) ?? 0,
      unitCost: parseNum(i.unitCost),
      batchCode: i.batchCode.trim() || null,
      expiryDate: i.expiryDate.trim() || null,
      serialNumber: i.serialNumber.trim() || null,
      notes: i.notes.trim() || null,
    }));
}

export function SupplierReturnFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();

  const [warehouseId, setWarehouseId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [purchaseOrderId, setPurchaseOrderId] = useState('');
  const [purchaseReceiptId, setPurchaseReceiptId] = useState('');
  const [reason, setReason] = useState<SupplierReturnReason>('OTHER');
  const [reasonNotes, setReasonNotes] = useState('');
  const [originType, setOriginType] = useState<SupplierReturnOriginType>('EXISTING_STOCK');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<FormItem[]>([emptyItem()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const returnQuery = useSupplierReturnQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreateSupplierReturnMutation();
  const updateMutation = useUpdateSupplierReturnMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && returnQuery.data) {
      const r = returnQuery.data;
      setWarehouseId(r.warehouseId);
      setSupplierId(r.supplierId);
      setPurchaseOrderId(r.purchaseOrderId ?? '');
      setPurchaseReceiptId(r.purchaseReceiptId ?? '');
      setReason(r.reason);
      setReasonNotes(r.reasonNotes ?? '');
      setOriginType(r.originType);
      setNotes(r.notes ?? '');
      setItems(
        r.items.length > 0
          ? r.items.map((item) => ({
              key: item.id,
              productId: item.productId,
              purchaseOrderItemId: item.purchaseOrderItemId ?? '',
              purchaseReceiptItemId: item.purchaseReceiptItemId ?? '',
              quantity: String(item.quantity),
              unitCost: item.unitCost != null ? String(item.unitCost) : '',
              batchCode: item.batchCode ?? '',
              expiryDate: item.expiryDate ?? '',
              serialNumber: item.serialNumber ?? '',
              notes: item.notes ?? '',
            }))
          : [emptyItem()],
      );
    }
  }, [mode, returnQuery.data]);

  const updateItem = (key: string, field: keyof FormItem, value: string) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const payloadItems = toItems(items);
    if (payloadItems.length === 0) {
      setFormError('Inclua ao menos um item com productId.');
      return;
    }
    if (!warehouseId.trim() || (mode === 'create' && !supplierId.trim())) {
      setFormError('Informe depósito e fornecedor.');
      return;
    }
    if (mode === 'create' && !currentStoreId) {
      setFormError('Selecione uma loja no contexto antes de criar a devolução.');
      return;
    }

    setSubmitting(true);
    try {
      const common = {
        warehouseId: warehouseId.trim(),
        purchaseOrderId: purchaseOrderId.trim() || null,
        purchaseReceiptId: purchaseReceiptId.trim() || null,
        reason,
        reasonNotes: reasonNotes.trim() || null,
        originType,
        notes: notes.trim() || null,
        items: payloadItems,
      };
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          storeId: currentStoreId!,
          supplierId: supplierId.trim(),
          ...common,
        });
        showMessage('Devolução criada em rascunho.', 'success');
        navigate(`/supplier-returns/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(common);
      showMessage('Devolução atualizada.', 'success');
      navigate(`/supplier-returns/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar a devolução.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && returnQuery.isLoading) {
    return <PageLoader label="Carregando devolução..." />;
  }
  if (mode === 'edit' && returnQuery.isError) {
    return <Alert severity="error">Não foi possível carregar a devolução.</Alert>;
  }
  if (mode === 'edit' && returnQuery.data && !returnQuery.data.canEdit) {
    return (
      <Alert severity="warning">
        Esta devolução não pode ser editada (status {returnQuery.data.status}).{' '}
        <Button component={RouterLink} to={`/supplier-returns/${id}`} size="small">
          Voltar ao detalhe
        </Button>
      </Alert>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Nova devolução a fornecedor' : 'Editar devolução a fornecedor'}
        </Typography>
        <Typography color="text.secondary">
          Registro em rascunho. Aprovação, despacho, conclusão e baixa de estoque são decididos pela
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
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Fornecedor (supplierId)"
              fullWidth
              required
              disabled={mode === 'edit'}
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              select
              label="Tipo de origem"
              fullWidth
              value={originType}
              onChange={(e) => setOriginType(e.target.value as SupplierReturnOriginType)}
            >
              {(Object.keys(SUPPLIER_RETURN_ORIGIN_TYPE_LABELS) as SupplierReturnOriginType[]).map((value) => (
                <MenuItem key={value} value={value}>
                  {SUPPLIER_RETURN_ORIGIN_TYPE_LABELS[value]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Pedido de compra de origem (purchaseOrderId)"
              fullWidth
              value={purchaseOrderId}
              onChange={(e) => setPurchaseOrderId(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Recebimento de origem (purchaseReceiptId)"
              fullWidth
              value={purchaseReceiptId}
              onChange={(e) => setPurchaseReceiptId(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              select
              label="Motivo"
              fullWidth
              required
              value={reason}
              onChange={(e) => setReason(e.target.value as SupplierReturnReason)}
            >
              {(Object.keys(SUPPLIER_RETURN_REASON_LABELS) as SupplierReturnReason[]).map((value) => (
                <MenuItem key={value} value={value}>
                  {SUPPLIER_RETURN_REASON_LABELS[value]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Detalhes do motivo"
              fullWidth
              value={reasonNotes}
              onChange={(e) => setReasonNotes(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Observações"
              fullWidth
              multiline
              minRows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              <TableCell>Qtd</TableCell>
              <TableCell>Custo unit.</TableCell>
              <TableCell>Lote</TableCell>
              <TableCell>Validade</TableCell>
              <TableCell>Nº série</TableCell>
              <TableCell>Observações</TableCell>
              <TableCell width={48} />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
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
                    value={item.quantity}
                    onChange={(e) => updateItem(item.key, 'quantity', e.target.value)}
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
                    value={item.batchCode}
                    onChange={(e) => updateItem(item.key, 'batchCode', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={item.expiryDate}
                    onChange={(e) => updateItem(item.key, 'expiryDate', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    value={item.serialNumber}
                    onChange={(e) => updateItem(item.key, 'serialNumber', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small"
                    fullWidth
                    value={item.notes}
                    onChange={(e) => updateItem(item.key, 'notes', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    aria-label="Remover item"
                    disabled={items.length <= 1}
                    onClick={() => setItems((prev) => prev.filter((i) => i.key !== item.key))}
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
          onClick={() => setItems((prev) => [...prev, emptyItem()])}
        >
          Adicionar item
        </Button>

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Salvando...' : 'Salvar'}
          </Button>
          <Button component={RouterLink} to={mode === 'edit' ? `/supplier-returns/${id}` : '/supplier-returns'}>
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

export function SupplierReturnCreatePage() {
  return <SupplierReturnFormPage mode="create" />;
}

export function SupplierReturnEditPage() {
  return <SupplierReturnFormPage mode="edit" />;
}
