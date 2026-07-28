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
import { contactTypeLabel } from '@/customers/customerMappers';
import type { ContactType, CustomerContact, CustomerContactPayload } from '@/customers/types';
import {
  useCreateCustomerContactMutation,
  useCustomerContactsQuery,
  useDeleteCustomerContactMutation,
  useUpdateCustomerContactMutation,
} from '@/customers/useCustomerSubResources';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: CustomerContactPayload = {
  type: 'GENERAL',
  name: '',
  email: '',
  phone: '',
  mobile: '',
  roleDescription: '',
  isDefault: false,
  notes: '',
};

export function CustomerContactsTab({ customerId }: { customerId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerContactsQuery(customerId);
  const createMutation = useCreateCustomerContactMutation(customerId);
  const updateMutation = useUpdateCustomerContactMutation(customerId);
  const deleteMutation = useDeleteCustomerContactMutation(customerId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerContact | null>(null);
  const [form, setForm] = useState<CustomerContactPayload>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<CustomerContact | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (contact: CustomerContact) => {
    setEditing(contact);
    setForm({
      type: contact.type,
      name: contact.name ?? '',
      email: contact.email ?? '',
      phone: contact.phone ?? '',
      mobile: contact.mobile ?? '',
      roleDescription: contact.roleDescription ?? '',
      isDefault: contact.isDefault,
      notes: contact.notes ?? '',
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ contactId: editing.id, payload: form });
        showMessage('Contato atualizado com sucesso', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Contato criado com sucesso', 'success');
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
      showMessage('Contato inativado com sucesso', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteTarget(null);
    }
  };

  const columns: DataTableColumn<CustomerContact>[] = [
    { id: 'type', label: 'Tipo', render: (row) => contactTypeLabel(row.type) },
    { id: 'name', label: 'Nome', render: (row) => row.name ?? '—' },
    { id: 'role', label: 'Função', render: (row) => row.roleDescription ?? '—' },
    { id: 'email', label: 'E-mail', render: (row) => row.email ?? '—' },
    { id: 'phone', label: 'Telefone/Celular', render: (row) => [row.phone, row.mobile].filter(Boolean).join(' / ') || '—' },
    { id: 'default', label: 'Padrão', render: (row) => (row.isDefault ? 'Sim' : 'Não') },
    { id: 'active', label: 'Ativo', render: (row) => (row.active ? 'Sim' : 'Não') },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar contato">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => setDeleteTarget(row)}
            aria-label="Inativar contato"
            disabled={!row.active}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  if (query.isLoading) {
    return <PageLoader label="Carregando contatos..." />;
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Novo contato
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        ariaLabel="Contatos do cliente"
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum contato cadastrado."
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? 'Editar contato' : 'Novo contato'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel id="contact-type-label">Tipo</InputLabel>
              <Select
                labelId="contact-type-label"
                label="Tipo"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as ContactType })}
              >
                <MenuItem value="GENERAL">Geral</MenuItem>
                <MenuItem value="FINANCIAL">Financeiro</MenuItem>
                <MenuItem value="COMMERCIAL">Comercial</MenuItem>
                <MenuItem value="OTHER">Outro</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Nome"
              value={form.name ?? ''}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              fullWidth
            />
            <TextField
              label="Função / cargo"
              value={form.roleDescription ?? ''}
              onChange={(event) => setForm({ ...form, roleDescription: event.target.value })}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="E-mail"
                value={form.email ?? ''}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                fullWidth
              />
              <TextField
                label="Telefone"
                value={form.phone ?? ''}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                fullWidth
              />
              <TextField
                label="Celular"
                value={form.mobile ?? ''}
                onChange={(event) => setForm({ ...form, mobile: event.target.value })}
                fullWidth
              />
            </Stack>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(form.isDefault)}
                  onChange={(event) => setForm({ ...form, isDefault: event.target.checked })}
                />
              }
              label="Contato padrão"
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
        title="Inativar contato"
        description="Confirma a inativação deste contato? O histórico é preservado."
        confirmLabel="Inativar"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </Stack>
  );
}
