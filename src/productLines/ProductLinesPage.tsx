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
import { useBrandsQuery } from '@/brands/useBrands';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import type { ProductLine, ProductLinePayload, ProductLineStatus } from '@/productLines/types';
import {
  useActivateProductLineMutation,
  useCreateProductLineMutation,
  useInactivateProductLineMutation,
  useProductLinesQuery,
  useUpdateProductLineMutation,
} from '@/productLines/useProductLines';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: ProductLinePayload = { brandId: '', code: '', name: '', description: '' };

export function ProductLinesPage() {
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [brandId, setBrandId] = useState('');
  const [status, setStatus] = useState<ProductLineStatus | ''>('');
  const [applied, setApplied] = useState({ search: '', brandId: '', status: '' as ProductLineStatus | '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProductLine | null>(null);
  const [form, setForm] = useState<ProductLinePayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      search: applied.search,
      brandId: applied.brandId,
      status: applied.status,
    }),
    [page, rowsPerPage, applied],
  );
  const query = useProductLinesQuery(params);
  const brandsQuery = useBrandsQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const createMutation = useCreateProductLineMutation();
  const updateMutation = useUpdateProductLineMutation();
  const activateMutation = useActivateProductLineMutation();
  const inactivateMutation = useInactivateProductLineMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: ProductLine) => {
    setEditing(item);
    setForm({
      brandId: item.brandId ?? '',
      code: item.code,
      name: item.name,
      description: item.description ?? '',
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const onSubmit = async () => {
    setFormError(null);
    const payload: ProductLinePayload = {
      brandId: form.brandId || null,
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description?.trim() || null,
    };
    if (!payload.code || !payload.name) {
      setFormError('Informe código e nome.');
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
        showMessage('Linha de produto atualizada', 'success');
      } else {
        await createMutation.mutateAsync(payload);
        showMessage('Linha de produto criada', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar a linha de produto.');
    }
  };

  const toggleStatus = async (item: ProductLine) => {
    try {
      if (item.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(item.id);
        showMessage('Linha de produto inativada', 'success');
      } else {
        await activateMutation.mutateAsync(item.id);
        showMessage('Linha de produto ativada', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const brandOptions = brandsQuery.data?.data ?? [];

  const columns: DataTableColumn<ProductLine>[] = [
    { id: 'code', label: 'Código', render: (row) => row.code },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'brand', label: 'Marca', render: (row) => row.brandName ?? '—' },
    { id: 'status', label: 'Situação', render: (row) => <StatusChip status={row.status} /> },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.PRODUCT_LINE_MANAGE}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                openEdit(row);
              }}
              aria-label="Editar linha de produto"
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
        title="Linhas de produto"
        description="Agrupamento de produtos por linha, opcionalmente vinculado a uma marca."
        actions={
          <CanAccess permission={PERMISSIONS.PRODUCT_LINE_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              Nova linha
            </Button>
          </CanAccess>
        }
      />

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({ search, brandId, status });
        }}
        onClear={() => {
          setSearch('');
          setBrandId('');
          setStatus('');
          setPage(0);
          setApplied({ search: '', brandId: '', status: '' });
        }}
      >
        <TextField
          label="Pesquisar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 200, flex: 1 }}
        />
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="product-line-brand-filter">Marca</InputLabel>
          <Select
            labelId="product-line-brand-filter"
            label="Marca"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {brandOptions.map((b) => (
              <MenuItem key={b.id} value={b.id}>
                {b.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="product-line-status-filter">Situação</InputLabel>
          <Select
            labelId="product-line-status-filter"
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductLineStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando linhas de produto..." />
      ) : (
        <DataTable
          ariaLabel="Lista de linhas de produto"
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
        <DialogTitle>{editing ? 'Editar linha de produto' : 'Nova linha de produto'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {formError ? <Stack color="error.main">{formError}</Stack> : null}
            <FormControl fullWidth>
              <InputLabel id="product-line-brand">Marca</InputLabel>
              <Select
                labelId="product-line-brand"
                label="Marca"
                value={form.brandId ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, brandId: e.target.value }))}
              >
                <MenuItem value="">Nenhuma</MenuItem>
                {brandOptions.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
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
