import AddIcon from '@mui/icons-material/Add';
import {
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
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
import { consentTypeLabel } from '@/customers/customerMappers';
import type { ConsentType, CustomerConsent, CustomerConsentPayload } from '@/customers/types';
import {
  useCreateCustomerConsentMutation,
  useCustomerConsentsQuery,
  useRevokeCustomerConsentMutation,
} from '@/customers/useCustomerSubResources';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: CustomerConsentPayload = {
  type: 'MARKETING',
  granted: true,
  notes: '',
};

function formatDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString('pt-BR') : '—';
}

export function CustomerConsentsTab({ customerId }: { customerId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerConsentsQuery(customerId);
  const createMutation = useCreateCustomerConsentMutation(customerId);
  const revokeMutation = useRevokeCustomerConsentMutation(customerId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CustomerConsentPayload>(emptyForm);
  const [revokeTarget, setRevokeTarget] = useState<CustomerConsent | null>(null);

  const submit = async () => {
    try {
      await createMutation.mutateAsync({ ...form, notes: form.notes?.trim() || null });
      showMessage('Consentimento registrado com sucesso', 'success');
      setDialogOpen(false);
      setForm(emptyForm);
    } catch (error) {
      showError(error);
    }
  };

  const confirmRevoke = async () => {
    if (!revokeTarget) return;
    try {
      await revokeMutation.mutateAsync(revokeTarget.id);
      showMessage('Consentimento revogado com sucesso', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setRevokeTarget(null);
    }
  };

  const columns: DataTableColumn<CustomerConsent>[] = [
    { id: 'type', label: 'Tipo', render: (row) => consentTypeLabel(row.type) },
    {
      id: 'granted',
      label: 'Situação',
      render: (row) =>
        row.revokedAt ? (
          <Chip size="small" label="Revogado" color="default" />
        ) : (
          <Chip size="small" label={row.granted ? 'Concedido' : 'Negado'} color={row.granted ? 'success' : 'warning'} />
        ),
    },
    { id: 'grantedAt', label: 'Concedido em', render: (row) => formatDateTime(row.grantedAt) },
    { id: 'revokedAt', label: 'Revogado em', render: (row) => formatDateTime(row.revokedAt) },
    { id: 'notes', label: 'Observações', render: (row) => row.notes ?? '—' },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          {row.active && !row.revokedAt ? (
            <Button size="small" color="warning" onClick={() => setRevokeTarget(row)}>
              Revogar
            </Button>
          ) : null}
        </CanAccess>
      ),
    },
  ];

  if (query.isLoading) {
    return <PageLoader label="Carregando consentimentos..." />;
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Novo consentimento
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        ariaLabel="Consentimentos do cliente (LGPD)"
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum consentimento registrado."
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Novo consentimento (LGPD)</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel id="consent-type-label">Tipo</InputLabel>
              <Select
                labelId="consent-type-label"
                label="Tipo"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as ConsentType })}
              >
                <MenuItem value="MARKETING">Marketing</MenuItem>
                <MenuItem value="DATA_PROCESSING">Tratamento de dados</MenuItem>
                <MenuItem value="OTHER">Outro</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Checkbox
                  checked={form.granted}
                  onChange={(event) => setForm({ ...form, granted: event.target.checked })}
                />
              }
              label="Consentimento concedido"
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
          <Button variant="contained" onClick={() => void submit()} disabled={createMutation.isPending}>
            Registrar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={revokeTarget !== null}
        title="Revogar consentimento"
        description="Confirma a revogação deste consentimento? O histórico é preservado (não é apagado)."
        confirmLabel="Revogar"
        loading={revokeMutation.isPending}
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => void confirmRevoke()}
      />
    </Stack>
  );
}
