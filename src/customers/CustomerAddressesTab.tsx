import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { addressTypeLabel } from '@/customers/customerMappers';
import type { AddressType, CustomerAddress, CustomerAddressPayload } from '@/customers/types';
import {
  useCreateCustomerAddressMutation,
  useCustomerAddressesQuery,
  useDeleteCustomerAddressMutation,
  useUpdateCustomerAddressMutation,
} from '@/customers/useCustomerSubResources';
import { formatCep } from '@/utils/masks';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: CustomerAddressPayload = {
  type: 'COMMERCIAL',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  isDefault: false,
  notes: '',
};

export function CustomerAddressesTab({ customerId }: { customerId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerAddressesQuery(customerId);
  const createMutation = useCreateCustomerAddressMutation(customerId);
  const updateMutation = useUpdateCustomerAddressMutation(customerId);
  const deleteMutation = useDeleteCustomerAddressMutation(customerId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [form, setForm] = useState<CustomerAddressPayload>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<CustomerAddress | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (address: CustomerAddress) => {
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
      isDefault: address.isDefault,
      notes: address.notes ?? '',
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ addressId: editing.id, payload: form });
        showMessage('Endereço atualizado com sucesso', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Endereço criado com sucesso', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showMessage('Endereço inativado com sucesso', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteTarget(null);
    }
  };

  const columns: DataTableColumn<CustomerAddress>[] = [
    { id: 'type', label: 'Tipo', render: (row) => addressTypeLabel(row.type) },
    {
      id: 'address',
      label: 'Endereço',
      render: (row) =>
        [row.street, row.number, row.complement, row.district].filter(Boolean).join(', ') || '—',
    },
    {
      id: 'city',
      label: 'Cidade/UF',
      render: (row) => `${row.city ?? '—'}${row.state ? `/${row.state}` : ''}`,
    },
    { id: 'zip', label: 'CEP', render: (row) => (row.zipCode ? formatCep(row.zipCode) : '—') },
    { id: 'default', label: 'Padrão', render: (row) => (row.isDefault ? 'Sim' : 'Não') },
    { id: 'active', label: 'Ativo', render: (row) => (row.active ? 'Sim' : 'Não') },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar endereço">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => setDeleteTarget(row)}
            aria-label="Inativar endereço"
            disabled={!row.active}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  if (query.isLoading) {
    return <PageLoader label="Carregando endereços..." />;
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Novo endereço
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        ariaLabel="Endereços do cliente"
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum endereço cadastrado."
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Editar endereço' : 'Novo endereço'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel id="address-type-label">Tipo</InputLabel>
              <Select
                labelId="address-type-label"
                label="Tipo"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as AddressType })}
              >
                <MenuItem value="COMMERCIAL">Comercial</MenuItem>
                <MenuItem value="BILLING">Cobrança</MenuItem>
                <MenuItem value="DELIVERY">Entrega</MenuItem>
                <MenuItem value="OTHER">Outro</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="CEP"
              value={form.zipCode ?? ''}
              onChange={(event) => setForm({ ...form, zipCode: formatCep(event.target.value) })}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Endereço"
                value={form.street ?? ''}
                onChange={(event) => setForm({ ...form, street: event.target.value })}
                fullWidth
              />
              <TextField
                label="Número"
                value={form.number ?? ''}
                onChange={(event) => setForm({ ...form, number: event.target.value })}
                sx={{ minWidth: 120 }}
              />
            </Stack>
            <TextField
              label="Complemento"
              value={form.complement ?? ''}
              onChange={(event) => setForm({ ...form, complement: event.target.value })}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Bairro"
                value={form.district ?? ''}
                onChange={(event) => setForm({ ...form, district: event.target.value })}
                fullWidth
              />
              <TextField
                label="Cidade"
                value={form.city ?? ''}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
                fullWidth
              />
              <TextField
                label="UF"
                value={form.state ?? ''}
                onChange={(event) => setForm({ ...form, state: event.target.value.toUpperCase() })}
                inputProps={{ maxLength: 2 }}
                sx={{ minWidth: 90 }}
              />
            </Stack>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(form.isDefault)}
                  onChange={(event) => setForm({ ...form, isDefault: event.target.checked })}
                />
              }
              label="Endereço padrão"
            />
            <TextField
              label="Observações"
              value={form.notes ?? ''}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => void submit()}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Inativar endereço"
        description="Confirma a inativação deste endereço? O histórico é preservado."
        confirmLabel="Inativar"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </Stack>
  );
}