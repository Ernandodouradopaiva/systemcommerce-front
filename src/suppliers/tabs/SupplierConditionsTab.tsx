import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Autocomplete,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  useCreateSupplierStoreConditionMutation,
  useDeleteSupplierStoreConditionMutation,
  useSupplierCommercialConditionQuery,
  useSupplierStoreConditionsQuery,
  useUpdateSupplierStoreConditionMutation,
  useUpsertSupplierCommercialConditionMutation,
} from '@/suppliers/useSupplierResources';
import type {
  SupplierCommercialConditionPayload,
  SupplierStoreCondition,
  SupplierStoreConditionPayload,
} from '@/suppliers/types';
import { formatMoney } from '@/utils/format';
import { PERMISSIONS } from '@/types/permissions';

const emptyStoreForm: SupplierStoreConditionPayload = {
  storeId: '',
  notes: '',
  paymentTermDays: null,
  paymentCondition: '',
  minOrderAmount: null,
  averageLeadTimeDays: null,
  active: true,
};

function CommercialConditionCard({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierCommercialConditionQuery(supplierId);
  const upsertMutation = useUpsertSupplierCommercialConditionMutation(supplierId);
  const [form, setForm] = useState<SupplierCommercialConditionPayload | null>(null);

  const current = form ?? {
    paymentTermDays: query.data?.paymentTermDays ?? null,
    paymentCondition: query.data?.paymentCondition ?? '',
    preferredCarrierName: query.data?.preferredCarrierName ?? '',
    minOrderAmount: query.data?.minOrderAmount ?? null,
    averageLeadTimeDays: query.data?.averageLeadTimeDays ?? null,
    notes: query.data?.notes ?? '',
  };

  const set = <K extends keyof SupplierCommercialConditionPayload>(
    field: K,
    value: SupplierCommercialConditionPayload[K],
  ) => setForm({ ...current, [field]: value });

  const save = async () => {
    try {
      await upsertMutation.mutateAsync(current);
      showMessage('Condições comerciais padrão salvas', 'success');
      setForm(null);
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant="subtitle1">Condições comerciais padrão (organização)</Typography>
        <Typography variant="body2" color="text.secondary">
          Servem como referência de cadastro. Totais e condições oficiais de cada compra são sempre calculados pela
          API no pedido de compra.
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Prazo de pagamento (dias)"
              type="number"
              fullWidth
              value={current.paymentTermDays ?? ''}
              onChange={(e) => set('paymentTermDays', e.target.value === '' ? null : Number(e.target.value))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Condição de pagamento"
              fullWidth
              value={current.paymentCondition ?? ''}
              onChange={(e) => set('paymentCondition', e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Transportadora preferida"
              fullWidth
              value={current.preferredCarrierName ?? ''}
              onChange={(e) => set('preferredCarrierName', e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              label="Pedido mínimo (R$)"
              type="number"
              fullWidth
              value={current.minOrderAmount ?? ''}
              onChange={(e) => set('minOrderAmount', e.target.value === '' ? null : Number(e.target.value))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              label="Lead time médio (dias)"
              type="number"
              fullWidth
              value={current.averageLeadTimeDays ?? ''}
              onChange={(e) => set('averageLeadTimeDays', e.target.value === '' ? null : Number(e.target.value))}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Observações"
              fullWidth
              multiline
              minRows={2}
              value={current.notes ?? ''}
              onChange={(e) => set('notes', e.target.value)}
            />
          </Grid>
        </Grid>
        <Stack direction="row" justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
            <Button variant="contained" disabled={upsertMutation.isPending} onClick={() => void save()}>
              Salvar condições padrão
            </Button>
          </CanAccess>
        </Stack>
      </Stack>
    </Paper>
  );
}

function StoreConditionsSection({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const { stores } = useCurrentStore();
  const query = useSupplierStoreConditionsQuery(supplierId);
  const createMutation = useCreateSupplierStoreConditionMutation(supplierId);
  const updateMutation = useUpdateSupplierStoreConditionMutation(supplierId);
  const deleteMutation = useDeleteSupplierStoreConditionMutation(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierStoreCondition | null>(null);
  const [form, setForm] = useState<SupplierStoreConditionPayload>(emptyStoreForm);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyStoreForm);
    setOpen(true);
  };

  const openEdit = (condition: SupplierStoreCondition) => {
    setEditing(condition);
    setForm({
      storeId: condition.storeId,
      notes: condition.notes ?? '',
      paymentTermDays: condition.paymentTermDays,
      paymentCondition: condition.paymentCondition ?? '',
      minOrderAmount: condition.minOrderAmount,
      averageLeadTimeDays: condition.averageLeadTimeDays,
      active: condition.active,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.storeId) {
      showError(new Error('Selecione uma loja'));
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ conditionId: editing.id, payload: form });
        showMessage('Condição por loja atualizada', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Condição por loja criada', 'success');
      }
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (condition: SupplierStoreCondition) => {
    try {
      await deleteMutation.mutateAsync(condition.id);
      showMessage('Condição por loja removida', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierStoreCondition>[] = [
    { id: 'store', label: 'Loja', render: (row) => `${row.storeCode ?? ''} — ${row.storeName ?? row.storeId}` },
    {
      id: 'term',
      label: 'Prazo (dias)',
      render: (row) => row.paymentTermDays ?? '—',
    },
    { id: 'condition', label: 'Condição', render: (row) => row.paymentCondition ?? '—' },
    {
      id: 'min',
      label: 'Pedido mínimo',
      render: (row) => (row.minOrderAmount != null ? formatMoney(row.minOrderAmount) : '—'),
    },
    {
      id: 'active',
      label: 'Situação',
      render: (row) => (
        <Chip size="small" label={row.active ? 'Ativa' : 'Inativa'} color={row.active ? 'success' : 'default'} />
      ),
    },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar condição por loja">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover condição por loja">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1">Observações/condições por loja</Typography>
          <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
            <Button startIcon={<AddIcon />} variant="contained" onClick={openCreate}>
              Nova condição por loja
            </Button>
          </CanAccess>
        </Stack>
        <DataTable
          columns={columns}
          rows={query.data ?? []}
          rowKey={(row) => row.id}
          emptyMessage="Nenhuma condição específica de loja cadastrada."
          ariaLabel="Condições por loja"
        />
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar condição por loja' : 'Nova condição por loja'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                options={stores}
                disabled={Boolean(editing)}
                value={stores.find((s) => s.storeId === form.storeId) ?? null}
                onChange={(_, value) => setForm((prev) => ({ ...prev, storeId: value?.storeId ?? '' }))}
                getOptionLabel={(option) => `${option.storeCode} — ${option.storeName}`}
                isOptionEqualToValue={(a, b) => a.storeId === b.storeId}
                renderInput={(params) => <TextField {...params} label="Loja" required />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Prazo de pagamento (dias)"
                type="number"
                fullWidth
                value={form.paymentTermDays ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    paymentTermDays: e.target.value === '' ? null : Number(e.target.value),
                  }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Pedido mínimo (R$)"
                type="number"
                fullWidth
                value={form.minOrderAmount ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    minOrderAmount: e.target.value === '' ? null : Number(e.target.value),
                  }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Condição de pagamento"
                fullWidth
                value={form.paymentCondition ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, paymentCondition: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Observações"
                fullWidth
                multiline
                minRows={2}
                value={form.notes ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => void submit()}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export function SupplierConditionsTab({ supplierId }: { supplierId: string }) {
  return (
    <Stack spacing={2}>
      <CommercialConditionCard supplierId={supplierId} />
      <Divider />
      <StoreConditionsSection supplierId={supplierId} />
    </Stack>
  );
}
