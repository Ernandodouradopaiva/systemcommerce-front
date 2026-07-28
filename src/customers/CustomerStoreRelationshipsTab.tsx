import EditIcon from '@mui/icons-material/Edit';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { CustomerStoreRelationship } from '@/customers/types';
import {
  useCustomerStoreRelationshipsQuery,
  useUpdateCustomerStoreRelationshipMutation,
} from '@/customers/useCustomerSubResources';
import { formatMoney } from '@/utils/format';
import { PERMISSIONS } from '@/types/permissions';

function formatDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString('pt-BR') : '—';
}

export function CustomerStoreRelationshipsTab({ customerId }: { customerId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerStoreRelationshipsQuery(customerId);
  const updateMutation = useUpdateCustomerStoreRelationshipMutation(customerId);

  const [editing, setEditing] = useState<CustomerStoreRelationship | null>(null);
  const [localNotes, setLocalNotes] = useState('');
  const [creditLimitOverride, setCreditLimitOverride] = useState('');

  const openEdit = (relationship: CustomerStoreRelationship) => {
    setEditing(relationship);
    setLocalNotes(relationship.localNotes ?? '');
    setCreditLimitOverride(
      relationship.creditLimitOverride != null ? String(relationship.creditLimitOverride) : '',
    );
  };

  const submit = async () => {
    if (!editing) return;
    try {
      await updateMutation.mutateAsync({
        storeId: editing.storeId,
        payload: {
          localNotes: localNotes.trim() || null,
          creditLimitOverride: creditLimitOverride.trim() ? Number(creditLimitOverride) : null,
        },
      });
      showMessage('Vínculo com a loja atualizado com sucesso', 'success');
      setEditing(null);
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<CustomerStoreRelationship>[] = [
    { id: 'store', label: 'Loja', render: (row) => `${row.storeCode} — ${row.storeName}` },
    { id: 'firstService', label: 'Primeiro atendimento', render: (row) => formatDateTime(row.firstServiceAt) },
    { id: 'lastPurchase', label: 'Última compra', render: (row) => formatDateTime(row.lastPurchaseAt) },
    { id: 'seller', label: 'Vendedor preferido', render: (row) => row.preferredSellerCode ?? '—' },
    {
      id: 'creditLimitOverride',
      label: 'Limite de crédito (loja)',
      align: 'right',
      render: (row) => (row.creditLimitOverride != null ? formatMoney(row.creditLimitOverride) : '—'),
    },
    { id: 'notes', label: 'Notas locais', render: (row) => row.localNotes ?? '—' },
    { id: 'status', label: 'Situação', render: (row) => (row.status === 'ACTIVE' ? 'Ativo' : 'Inativo') },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar vínculo com a loja">
            <EditIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  if (query.isLoading) {
    return <PageLoader label="Carregando lojas..." />;
  }

  return (
    <Stack spacing={2}>
      <DataTable
        ariaLabel="Vínculos do cliente por loja"
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Cliente sem vínculo com nenhuma loja ainda."
      />

      <Dialog open={editing !== null} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {editing ? `Vínculo com ${editing.storeCode} — ${editing.storeName}` : 'Vínculo com a loja'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Limite de crédito específico da loja"
              type="number"
              value={creditLimitOverride}
              onChange={(event) => setCreditLimitOverride(event.target.value)}
              helperText="Sobrescreve o limite global do cliente apenas para esta loja. Deixe em branco para usar o limite global."
              fullWidth
            />
            <TextField
              label="Notas locais"
              value={localNotes}
              onChange={(event) => setLocalNotes(event.target.value)}
              multiline
              minRows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancelar</Button>
          <Button variant="contained" onClick={() => void submit()} disabled={updateMutation.isPending}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
