import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  useCreateSupplierAddressMutation,
  useDeleteSupplierAddressMutation,
  useSupplierAddressesQuery,
  useUpdateSupplierAddressMutation,
} from '@/suppliers/useSupplierResources';
import type { SupplierAddress, SupplierAddressPayload, SupplierAddressType } from '@/suppliers/types';
import { PERMISSIONS } from '@/types/permissions';

const TYPE_LABELS: Record<SupplierAddressType, string> = {
  COMMERCIAL: 'Comercial',
  BILLING: 'Cobrança',
  DELIVERY: 'Entrega',
  OTHER: 'Outro',
};

const emptyForm: SupplierAddressPayload = {
  type: 'COMMERCIAL',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  primary: false,
};

export function SupplierAddressesTab({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierAddressesQuery(supplierId);
  const createMutation = useCreateSupplierAddressMutation(supplierId);
  const updateMutation = useUpdateSupplierAddressMutation(supplierId);
  const deleteMutation = useDeleteSupplierAddressMutation(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierAddress | null>(null);
  const [form, setForm] = useState<SupplierAddressPayload>(emptyForm);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (address: SupplierAddress) => {
    setEditing(address);
    setForm({
      type: address.type,
      zipCode: address.zipCode ?? '',
      street: address.street ?? '',
      number: address.number ?? '',
      complement: address.complement ?? '',
      district: address.district ?? '',
      city: address.city ?? '',
      state: address.state ?? '',
      primary: address.primary,
    });
    setOpen(true);
  };

  const submit = async () => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ addressId: editing.id, payload: form });
        showMessage('Endereço atualizado', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Endereço criado', 'success');
      }
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (address: SupplierAddress) => {
    try {
      await deleteMutation.mutateAsync(address.id);
      showMessage('Endereço removido', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierAddress>[] = [
    { id: 'type', label: 'Tipo', render: (row) => TYPE_LABELS[row.type] },
    {
      id: 'address',
      label: 'Endereço',
      render: (row) => [row.street, row.number, row.complement].filter(Boolean).join(', ') || '—',
    },
    { id: 'district', label: 'Bairro', render: (row) => row.district ?? '—' },
    {
      id: 'city',
      label: 'Cidade/UF',
      render: (row) => (row.city || row.state ? `${row.city ?? ''}${row.state ? `/${row.state}` : ''}` : '—'),
    },
    {
      id: 'primary',
      label: 'Principal',
      render: (row) => (row.primary ? <Chip size="small" label="Principal" color="primary" /> : null),
    },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar endereço">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover endereço">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <Button startIcon={<AddIcon />} variant="contained" onClick={openCreate}>
            Novo endereço
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum endereço cadastrado."
        ariaLabel="Endereços do fornecedor"
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar endereço' : 'Novo endereço'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="address-type-label">Tipo</InputLabel>
                <Select
                  labelId="address-type-label"
                  label="Tipo"
                  value={form.type}
                  onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as SupplierAddressType }))}
                >
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="CEP"
                fullWidth
                value={form.zipCode ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, zipCode: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label="Logradouro"
                fullWidth
                value={form.street ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, street: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Número"
                fullWidth
                value={form.number ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, number: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Complemento"
                fullWidth
                value={form.complement ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, complement: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Bairro"
                fullWidth
                value={form.district ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, district: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label="Cidade"
                fullWidth
                value={form.city ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="UF"
                fullWidth
                value={form.state ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, state: e.target.value.toUpperCase() }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(form.primary)}
                    onChange={(e) => setForm((prev) => ({ ...prev, primary: e.target.checked }))}
                  />
                }
                label="Endereço principal"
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
    </Stack>
  );
}
