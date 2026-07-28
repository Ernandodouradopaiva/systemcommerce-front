import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import {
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
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { useSupplierStatusHistoryQuery } from '@/suppliers/useSuppliers';
import {
  useCreateSupplierDocumentMutation,
  useDeleteSupplierDocumentMutation,
  useSupplierDocumentsQuery,
} from '@/suppliers/useSupplierResources';
import type {
  SupplierDocumentMeta,
  SupplierDocumentPayload,
  SupplierStatusHistoryEntry,
} from '@/suppliers/types';
import { PERMISSIONS } from '@/types/permissions';

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
  BLOCKED: 'Bloqueado',
};

function statusColor(status: string | null): 'success' | 'default' | 'error' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'BLOCKED') return 'error';
  return 'default';
}

function StatusHistorySection({ supplierId }: { supplierId: string }) {
  const query = useSupplierStatusHistoryQuery(supplierId);

  const columns: DataTableColumn<SupplierStatusHistoryEntry>[] = [
    {
      id: 'changedAt',
      label: 'Data',
      render: (row) => new Date(row.changedAt).toLocaleString('pt-BR'),
    },
    {
      id: 'from',
      label: 'De',
      render: (row) =>
        row.fromStatus ? (
          <Chip size="small" label={STATUS_LABELS[row.fromStatus] ?? row.fromStatus} color={statusColor(row.fromStatus)} />
        ) : (
          '—'
        ),
    },
    {
      id: 'to',
      label: 'Para',
      render: (row) => (
        <Chip size="small" label={STATUS_LABELS[row.toStatus] ?? row.toStatus} color={statusColor(row.toStatus)} />
      ),
    },
    { id: 'notes', label: 'Motivo/observação', render: (row) => row.notes ?? '—' },
    { id: 'user', label: 'Usuário', render: (row) => row.changedByUserName ?? '—' },
  ];

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant="subtitle1">Histórico de status</Typography>
        <Typography variant="body2" color="text.secondary">
          Registro permanente — nunca é apagado, inclusive em ativações, inativações e bloqueios.
        </Typography>
        <DataTable
          columns={columns}
          rows={query.data ?? []}
          rowKey={(row) => row.id}
          emptyMessage="Nenhuma alteração de status registrada."
          ariaLabel="Histórico de status do fornecedor"
        />
      </Stack>
    </Paper>
  );
}

const emptyDocumentForm: SupplierDocumentPayload = { name: '', type: '', fileRef: '' };

function DocumentsSection({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierDocumentsQuery(supplierId);
  const createMutation = useCreateSupplierDocumentMutation(supplierId);
  const deleteMutation = useDeleteSupplierDocumentMutation(supplierId);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<SupplierDocumentPayload>(emptyDocumentForm);

  const submit = async () => {
    if (!form.name.trim()) {
      showError(new Error('Nome do documento é obrigatório'));
      return;
    }
    try {
      await createMutation.mutateAsync(form);
      showMessage('Documento registrado', 'success');
      setForm(emptyDocumentForm);
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (document: SupplierDocumentMeta) => {
    try {
      await deleteMutation.mutateAsync(document.id);
      showMessage('Documento removido', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierDocumentMeta>[] = [
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'type', label: 'Tipo', render: (row) => row.type ?? '—' },
    {
      id: 'fileRef',
      label: 'Referência/URL',
      render: (row) =>
        row.fileRef ? (
          <a href={row.fileRef} target="_blank" rel="noreferrer">
            {row.fileRef}
          </a>
        ) : (
          '—'
        ),
    },
    { id: 'uploadedAt', label: 'Registrado em', render: (row) => new Date(row.uploadedAt).toLocaleString('pt-BR') },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover documento">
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
          <Typography variant="subtitle1">Documentos (metadados)</Typography>
          <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
            <Button startIcon={<AddIcon />} variant="contained" onClick={() => setOpen(true)}>
              Registrar documento
            </Button>
          </CanAccess>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Apenas metadados (nome, tipo e referência externa) — sem upload de arquivos binários.
        </Typography>
        <DataTable
          columns={columns}
          rows={query.data ?? []}
          rowKey={(row) => row.id}
          emptyMessage="Nenhum documento registrado."
          ariaLabel="Documentos do fornecedor"
        />
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar documento</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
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
                label="Tipo"
                fullWidth
                value={form.type ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Referência/URL do arquivo"
                fullWidth
                value={form.fileRef ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, fileRef: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => void submit()} disabled={createMutation.isPending}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export function SupplierHistoryTab({ supplierId }: { supplierId: string }) {
  return (
    <Stack spacing={2}>
      <StatusHistorySection supplierId={supplierId} />
      <Divider />
      <DocumentsSection supplierId={supplierId} />
    </Stack>
  );
}
