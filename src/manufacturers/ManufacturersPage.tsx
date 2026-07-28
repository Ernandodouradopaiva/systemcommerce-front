import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import type { Manufacturer, ManufacturerPayload, ManufacturerStatus } from '@/manufacturers/types';
import {
  useActivateManufacturerMutation,
  useCreateManufacturerMutation,
  useInactivateManufacturerMutation,
  useManufacturersQuery,
  useUpdateManufacturerMutation,
} from '@/manufacturers/useManufacturers';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: ManufacturerPayload = {
  code: '',
  name: '',
  description: '',
  countryCode: '',
  website: '',
  logoUrl: '',
};

export function ManufacturersPage() {
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ManufacturerStatus | ''>('');
  const [applied, setApplied] = useState({ search: '', status: '' as ManufacturerStatus | '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Manufacturer | null>(null);
  const [form, setForm] = useState<ManufacturerPayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: applied.search, status: applied.status }),
    [page, rowsPerPage, applied],
  );
  const query = useManufacturersQuery(params);
  const createMutation = useCreateManufacturerMutation();
  const updateMutation = useUpdateManufacturerMutation();
  const activateMutation = useActivateManufacturerMutation();
  const inactivateMutation = useInactivateManufacturerMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: Manufacturer) => {
    setEditing(item);
    setForm({
      code: item.code,
      name: item.name,
      description: item.description ?? '',
      countryCode: item.countryCode ?? '',
      website: item.website ?? '',
      logoUrl: item.logoUrl ?? '',
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const onSubmit = async () => {
    setFormError(null);
    const payload: ManufacturerPayload = {
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description?.trim() || null,
      countryCode: form.countryCode?.trim() || null,
      website: form.website?.trim() || null,
      logoUrl: form.logoUrl?.trim() || null,
    };
    if (!payload.code || !payload.name) {
      setFormError('Informe código e nome.');
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
        showMessage('Fabricante atualizado', 'success');
      } else {
        await createMutation.mutateAsync(payload);
        showMessage('Fabricante criado', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar o fabricante.');
    }
  };

  const toggleStatus = async (item: Manufacturer) => {
    try {
      if (item.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(item.id);
        showMessage('Fabricante inativado', 'success');
      } else {
        await activateMutation.mutateAsync(item.id);
        showMessage('Fabricante ativado', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<Manufacturer>[] = [
    { id: 'code', label: 'Código', render: (row) => row.code },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'country', label: 'País', render: (row) => row.countryCode ?? '—' },
    { id: 'website', label: 'Site', render: (row) => row.website ?? '—' },
    { id: 'status', label: 'Situação', render: (row) => <StatusChip status={row.status} /> },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.MANUFACTURER_MANAGE}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                openEdit(row);
              }}
              aria-label="Editar fabricante"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <Button
              size="small"
              color={row.status === 'ACTIVE' ? 'warning' : 'success'}
              onClick={(e) => {
                e.stopPropagation();
                void toggleStatus(row);
              }}
            >
              {row.status === 'ACTIVE' ? 'Inativar' : 'Ativar'}
            </Button>
          </CanAccess>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Fabricantes"
        description="Cadastro de fabricantes para o catálogo de produtos."
        actions={
          <CanAccess permission={PERMISSIONS.MANUFACTURER_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              Novo fabricante
            </Button>
          </CanAccess>
        }
      />

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({ search, status });
        }}
        onClear={() => {
          setSearch('');
          setStatus('');
          setPage(0);
          setApplied({ search: '', status: '' });
        }}
      >
        <TextField
          label="Pesquisar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 220, flex: 1 }}
        />
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="manufacturer-status-filter">Situação</InputLabel>
          <Select
            labelId="manufacturer-status-filter"
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as ManufacturerStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando fabricantes..." />
      ) : (
        <DataTable
          ariaLabel="Lista de fabricantes"
          columns={columns}
          rows={query.data?.data ?? []}
          rowKey={(row) => row.id}
          footer={
            <ServerPagination
              page={page}
              rowsPerPage={rowsPerPage}
              totalElements={query.data?.page.totalElements ?? 0}
              onPageChange={setPage}
              onRowsPerPageChange={(size) => {
                setRowsPerPage(size);
                setPage(0);
              }}
            />
          }
        />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar fabricante' : 'Novo fabricante'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {formError ? <Stack color="error.main">{formError}</Stack> : null}
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              required
              fullWidth
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
              fullWidth
            />
            <TextField
              label="Descrição"
              value={form.description ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              multiline
              minRows={2}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="País (ISO-2)"
                value={form.countryCode ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, countryCode: e.target.value }))}
                sx={{ width: 140 }}
              />
              <TextField
                label="Site"
                value={form.website ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                fullWidth
              />
            </Stack>
            <TextField
              label="URL do logo"
              value={form.logoUrl ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={createMutation.isPending || updateMutation.isPending}
            onClick={() => void onSubmit()}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
