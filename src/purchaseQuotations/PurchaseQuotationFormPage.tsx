import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Alert,
  Box,
  Button,
  Grid,
  IconButton,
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
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { PurchaseQuotationItemPayload } from '@/purchaseQuotations/types';
import { useCreatePurchaseQuotationMutation } from '@/purchaseQuotations/usePurchaseQuotations';
import { useCurrentStore } from '@/storeContext/StoreContext';

type FormItem = {
  key: string;
  productId: string;
  description: string;
  quantity: string;
  unit: string;
};

function emptyItem(): FormItem {
  return {
    key: crypto.randomUUID(),
    productId: '',
    description: '',
    quantity: '1',
    unit: '',
  };
}

function parseNum(value: string): number {
  const t = value.trim();
  if (!t) return 0;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function toItems(items: FormItem[]): PurchaseQuotationItemPayload[] {
  return items
    .filter((i) => i.description.trim())
    .map((i) => ({
      productId: i.productId.trim() || null,
      description: i.description.trim(),
      quantity: parseNum(i.quantity),
      unit: i.unit.trim() || null,
    }));
}

export function PurchaseQuotationCreatePage() {
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const { showMessage, showError } = useGlobalError();
  const createMutation = useCreatePurchaseQuotationMutation();

  const [buyerUserId, setBuyerUserId] = useState('');
  const [responseDeadline, setResponseDeadline] = useState('');
  const [supplierIds, setSupplierIds] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<FormItem[]>([emptyItem()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateItem = (key: string, field: keyof FormItem, value: string) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const payloadItems = toItems(items);
    if (payloadItems.length === 0) {
      setFormError('Inclua ao menos um item com descrição.');
      return;
    }
    if (!currentStoreId) {
      setFormError('Selecione uma loja no contexto antes de criar a cotação.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createMutation.mutateAsync({
        storeId: currentStoreId,
        buyerUserId: buyerUserId.trim() || null,
        responseDeadline: responseDeadline.trim() ? new Date(responseDeadline).toISOString() : null,
        notes: notes.trim() || null,
        supplierIds: supplierIds
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        items: payloadItems,
      });
      showMessage('Cotação de compra criada em rascunho.', 'success');
      navigate(`/purchase-quotations/${created.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível criar a cotação de compra.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">Nova cotação de compra</Typography>
        <Typography color="text.secondary">
          Criação manual. Fornecedores podem ser convidados agora ou depois, no detalhe da cotação.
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
              label="Comprador (buyerUserId)"
              fullWidth
              value={buyerUserId}
              onChange={(e) => setBuyerUserId(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Prazo para resposta"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={responseDeadline}
              onChange={(e) => setResponseDeadline(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Fornecedores a convidar (IDs separados por vírgula)"
              fullWidth
              value={supplierIds}
              onChange={(e) => setSupplierIds(e.target.value)}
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
              <TableCell>Produto (ID, opcional)</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell>Quantidade</TableCell>
              <TableCell>Unidade</TableCell>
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
                    fullWidth
                    value={item.description}
                    onChange={(e) => updateItem(item.key, 'description', e.target.value)}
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
                    value={item.unit}
                    onChange={(e) => updateItem(item.key, 'unit', e.target.value)}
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
          <Button component={RouterLink} to="/purchase-quotations">
            Cancelar
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}
