import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Alert,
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
import { useAuth } from '@/auth/AuthContext';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  useCreateSupplierBankAccountMutation,
  useDeleteSupplierBankAccountMutation,
  useSupplierBankAccountsQuery,
  useUpdateSupplierBankAccountMutation,
} from '@/suppliers/useSupplierResources';
import type {
  SupplierBankAccount,
  SupplierBankAccountPayload,
  SupplierBankAccountType,
} from '@/suppliers/types';
import { PERMISSIONS } from '@/types/permissions';

const TYPE_LABELS: Record<SupplierBankAccountType, string> = {
  CHECKING: 'Corrente',
  SAVINGS: 'Poupança',
};

const emptyForm: SupplierBankAccountPayload = {
  bankCode: '',
  agency: '',
  account: '',
  accountType: 'CHECKING',
  pixKey: '',
  holderName: '',
  active: true,
};

function BankAccountsContent({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierBankAccountsQuery(supplierId);
  const createMutation = useCreateSupplierBankAccountMutation(supplierId);
  const updateMutation = useUpdateSupplierBankAccountMutation(supplierId);
  const deleteMutation = useDeleteSupplierBankAccountMutation(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierBankAccount | null>(null);
  const [form, setForm] = useState<SupplierBankAccountPayload>(emptyForm);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (account: SupplierBankAccount) => {
    setEditing(account);
    setForm({
      bankCode: account.bankCode ?? '',
      agency: account.agency ?? '',
      account: account.account ?? '',
      accountType: account.accountType ?? 'CHECKING',
      pixKey: account.pixKey ?? '',
      holderName: account.holderName ?? '',
      active: account.active,
    });
    setOpen(true);
  };

  const submit = async () => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ accountId: editing.id, payload: form });
        showMessage('Conta bancária atualizada', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Conta bancária criada', 'success');
      }
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (account: SupplierBankAccount) => {
    try {
      await deleteMutation.mutateAsync(account.id);
      showMessage('Conta bancária removida', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierBankAccount>[] = [
    { id: 'bank', label: 'Banco', render: (row) => row.bankCode ?? '—' },
    { id: 'agency', label: 'Agência', render: (row) => row.agency ?? '—' },
    { id: 'account', label: 'Conta', render: (row) => row.account ?? '—' },
    { id: 'type', label: 'Tipo', render: (row) => (row.accountType ? TYPE_LABELS[row.accountType] : '—') },
    { id: 'pix', label: 'Chave PIX', render: (row) => row.pixKey ?? '—' },
    { id: 'holder', label: 'Titular', render: (row) => row.holderName ?? '—' },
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
        <CanAccess permission={PERMISSIONS.SUPPLIER_BANK_DATA_MANAGE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar conta bancária">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover conta bancária">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Dados bancários são sensíveis — visíveis apenas para usuários com permissão dedicada.
      </Alert>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.SUPPLIER_BANK_DATA_MANAGE}>
          <Button startIcon={<AddIcon />} variant="contained" onClick={openCreate}>
            Nova conta bancária
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhuma conta bancária cadastrada."
        ariaLabel="Contas bancárias do fornecedor"
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar conta bancária' : 'Nova conta bancária'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Código do banco"
                fullWidth
                value={form.bankCode ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, bankCode: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Agência"
                fullWidth
                value={form.agency ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, agency: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Conta"
                fullWidth
                value={form.account ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, account: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="bank-account-type-label">Tipo de conta</InputLabel>
                <Select
                  labelId="bank-account-type-label"
                  label="Tipo de conta"
                  value={form.accountType ?? 'CHECKING'}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, accountType: e.target.value as SupplierBankAccountType }))
                  }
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
                label="Chave PIX"
                fullWidth
                value={form.pixKey ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, pixKey: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Titular da conta"
                fullWidth
                value={form.holderName ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, holderName: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(form.active)}
                    onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  />
                }
                label="Conta ativa"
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

export function SupplierBankAccountsTab({ supplierId }: { supplierId: string }) {
  const { hasPermission } = useAuth();
  if (!hasPermission(PERMISSIONS.SUPPLIER_BANK_DATA_READ)) {
    return <Alert severity="warning">Você não tem permissão para visualizar dados bancários.</Alert>;
  }
  return <BankAccountsContent supplierId={supplierId} />;
}
