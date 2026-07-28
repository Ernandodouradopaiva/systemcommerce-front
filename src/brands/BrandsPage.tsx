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
import type { Brand, BrandPayload, BrandStatus } from '@/brands/types';
import {
  useActivateBrandMutation,
  useBrandsQuery,
  useCreateBrandMutation,
  useInactivateBrandMutation,
  useUpdateBrandMutation,
} from '@/brands/useBrands';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: BrandPayload = {
  code: '',
  name: '',
  description: '',
  countryCode: '',
  website: '',
  logoUrl: '',
};

export function BrandsPage() {
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<BrandStatus | ''>('');
  const [applied, setApplied] = useState({ search: '', status: '' as BrandStatus | '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState<BrandPayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: applied.search, status: applied.status }),
    [page, rowsPerPage, applied],
  );
  const query = useBrandsQuery(params);
  const createMutation = useCreateBrandMutation();
  const updateMutation = useUpdateBrandMutation();
  const activateMutation = useActivateBrandMutation();
  const inactivateMutation = useInactivateBrandMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setForm({
      code: brand.code,
      name: brand.name,
      description: brand.description ?? '',
      countryCode: brand.countryCode ?? '',
      website: brand.website ?? '',
      logoUrl: brand.logoUrl ?? '',
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const onSubmit = async () => {
    setFormError(null);
    const payload: BrandPayload = {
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
        showMessage('Marca atualizada', 'success');
      } else {
        await createMutation.mutateAsync(payload);
        showMessage('Marca criada', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar a marca.');
    }
  };

  const toggleStatus = async (brand: Brand) => {
    try {
      if (brand.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(brand.id);
        showMessage('Marca inativada', 'success');
      } else {
        await activateMutation.mutateAsync(brand.id);
        showMessage('Marca ativada', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<Brand>[] = [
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
          <CanAccess permission={PERMISSIONS.BRAND_MANAGE}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                openEdit(row);
              }}
              aria-label="Editar marca"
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
        title="Marcas"
        description="Cadastro de marcas para o catálogo de produtos."
        actions={
          <CanAccess permission={PERMISSIONS.BRAND_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              Nova marca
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
          <InputLabel id="brand-status-filter">Situação</InputLabel>
          <Select
            labelId="brand-status-filter"
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as BrandStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando marcas..." />
      ) : (
        <DataTable
          ariaLabel="Lista de marcas"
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
        <DialogTitle>{editing ? 'Editar marca' : 'Nova marca'}</DialogTitle>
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
