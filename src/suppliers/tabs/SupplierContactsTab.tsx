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
  useCreateSupplierContactMutation,
  useDeleteSupplierContactMutation,
  useSupplierContactsQuery,
  useUpdateSupplierContactMutation,
} from '@/suppliers/useSupplierResources';
import type { SupplierContact, SupplierContactPayload, SupplierContactType } from '@/suppliers/types';
import { PERMISSIONS } from '@/types/permissions';

const TYPE_LABELS: Record<SupplierContactType, string> = {
  GENERAL: 'Geral',
  FINANCIAL: 'Financeiro',
  COMMERCIAL: 'Comercial',
  OTHER: 'Outro',
};

const emptyForm: SupplierContactPayload = {
  type: 'GENERAL',
  name: '',
  phone: '',
  email: '',
  role: '',
  primary: false,
};

export function SupplierContactsTab({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierContactsQuery(supplierId);
  const createMutation = useCreateSupplierContactMutation(supplierId);
  const updateMutation = useUpdateSupplierContactMutation(supplierId);
  const deleteMutation = useDeleteSupplierContactMutation(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierContact | null>(null);
  const [form, setForm] = useState<SupplierContactPayload>(emptyForm);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (contact: SupplierContact) => {
    setEditing(contact);
    setForm({
      type: contact.type,
      name: contact.name,
      phone: contact.phone ?? '',
      email: contact.email ?? '',
      role: contact.role ?? '',
      primary: contact.primary,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) {
      showError(new Error('Nome é obrigatório'));
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ contactId: editing.id, payload: form });
        showMessage('Contato atualizado', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Contato criado', 'success');
      }
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (contact: SupplierContact) => {
    try {
      await deleteMutation.mutateAsync(contact.id);
      showMessage('Contato removido', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierContact>[] = [
    { id: 'type', label: 'Tipo', render: (row) => TYPE_LABELS[row.type] },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'role', label: 'Cargo', render: (row) => row.role ?? '—' },
    { id: 'phone', label: 'Telefone', render: (row) => row.phone ?? '—' },
    { id: 'email', label: 'E-mail', render: (row) => row.email ?? '—' },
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
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar contato">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover contato">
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
            Novo contato
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum contato cadastrado."
        ariaLabel="Contatos do fornecedor"
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar contato' : 'Novo contato'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="contact-type-label">Tipo</InputLabel>
                <Select
                  labelId="contact-type-label"
                  label="Tipo"
                  value={form.type}
                  onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as SupplierContactType }))}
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
                label="Cargo"
                fullWidth
                value={form.role ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Nome"
                required
                fullWidth
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Telefone"
                fullWidth
                value={form.phone ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="E-mail"
                fullWidth
                value={form.email ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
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
                label="Contato principal"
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
