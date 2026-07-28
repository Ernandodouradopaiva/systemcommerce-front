import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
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
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';
import {
  WAREHOUSE_TYPE_LABELS,
  type Warehouse,
  type WarehousePayload,
  type WarehouseStatus,
  type WarehouseType,
} from '@/warehouses/types';
import {
  useActivateWarehouseMutation,
  useCreateWarehouseMutation,
  useInactivateWarehouseMutation,
  useUpdateWarehouseMutation,
  useWarehousesQuery,
} from '@/warehouses/useWarehouses';

function emptyForm(storeId: string): WarehousePayload {
  return {
    storeId,
    code: '',
    name: '',
    allowsSale: true,
    warehouseType: 'SALE',
    central: false,
    virtualWarehouse: false,
    blockedForMovement: false,
  };
}

export function WarehousesPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId, stores } = useCurrentStore();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<WarehouseStatus | ''>('');
  const [applied, setApplied] = useState({ search: '', status: '' as WarehouseStatus | '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState<WarehousePayload>(emptyForm(currentStoreId ?? ''));
  const [formError, setFormError] = useState<string | null>(null);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: applied.search, status: applied.status }),
    [page, rowsPerPage, applied],
  );
  const query = useWarehousesQuery(params);
  const createMutation = useCreateWarehouseMutation();
  const updateMutation = useUpdateWarehouseMutation();
  const activateMutation = useActivateWarehouseMutation();
  const inactivateMutation = useInactivateWarehouseMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(currentStoreId ?? stores[0]?.storeId ?? ''));
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: Warehouse) => {
    setEditing(item);
    setForm({
      storeId: item.storeId,
      code: item.code,
      name: item.name,
      allowsSale: item.allowsSale,
      warehouseType: item.warehouseType,
      central: item.central,
      virtualWarehouse: item.virtualWarehouse,
      blockedForMovement: item.blockedForMovement,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const onSubmit = async () => {
    setFormError(null);
    if (!form.storeId || !form.code.trim() || !form.name.trim()) {
      setFormError('Informe loja, código e nome.');
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload: form });
        showMessage('Depósito atualizado', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Depósito criado', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar o depósito.');
    }
  };

  const toggleStatus = async (item: Warehouse) => {
    try {
      if (item.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(item.id);
        showMessage('Depósito inativado', 'success');
      } else {
        await activateMutation.mutateAsync(item.id);
        showMessage('Depósito ativado', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<Warehouse>[] = [
    { id: 'code', label: 'Código', render: (row) => row.code },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'store', label: 'Loja', render: (row) => row.storeCode ?? '—' },
    { id: 'type', label: 'Tipo', render: (row) => WAREHOUSE_TYPE_LABELS[row.warehouseType] },
    {
      id: 'flags',
      label: 'Características',
      render: (row) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {row.central ? <Chip size="small" label="Central" color="primary" /> : null}
          {row.virtualWarehouse ? <Chip size="small" label="Virtual" /> : null}
          {row.blockedForMovement ? <Chip size="small" label="Bloqueado" color="error" /> : null}
        </Stack>
      ),
    },
    { id: 'status', label: 'Situação', render: (row) => <StatusChip status={row.status} /> },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_READ}>
            <IconButton
              size="small"
              component={RouterLink}
              to={`/warehouses/${row.id}/locations`}
              onClick={(e) => e.stopPropagation()}
              aria-label="Zonas e localizações"
            >
              <PlaceOutlinedIcon fontSize="small" />
            </IconButton>
          </CanAccess>
          <CanAccess permission={PERMISSIONS.WAREHOUSE_MANAGE}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                openEdit(row);
              }}
              aria-label="Editar depósito"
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
        title="Depósitos"
        description="Cadastro de depósitos por loja, incluindo tipo, depósito central, virtual e bloqueio para movimentação."
        actions={
          <CanAccess permission={PERMISSIONS.WAREHOUSE_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              Novo depósito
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
          <InputLabel id="warehouse-status-filter">Situação</InputLabel>
          <Select
            labelId="warehouse-status-filter"
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as WarehouseStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando depósitos..." />
      ) : (
        <DataTable
          ariaLabel="Lista de depósitos"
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
        <DialogTitle>{editing ? 'Editar depósito' : 'Novo depósito'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {formError ? <Stack color="error.main">{formError}</Stack> : null}
            <FormControl fullWidth>
              <InputLabel id="warehouse-store">Loja</InputLabel>
              <Select
                labelId="warehouse-store"
                label="Loja"
                value={form.storeId}
                disabled={Boolean(editing)}
                onChange={(e) => setForm((p) => ({ ...p, storeId: e.target.value }))}
              >
                {stores.map((store) => (
                  <MenuItem key={store.storeId} value={store.storeId}>
                    {store.storeCode} — {store.storeName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack direction="row" spacing={2}>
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
            </Stack>
            <FormControl fullWidth>
              <InputLabel id="warehouse-type">Tipo</InputLabel>
              <Select
                labelId="warehouse-type"
                label="Tipo"
                value={form.warehouseType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, warehouseType: e.target.value as WarehouseType }))
                }
              >
                {Object.entries(WAREHOUSE_TYPE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.allowsSale ?? false}
                    onChange={(e) => setForm((p) => ({ ...p, allowsSale: e.target.checked }))}
                  />
                }
                label="Permite venda"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.central ?? false}
                    onChange={(e) => setForm((p) => ({ ...p, central: e.target.checked }))}
                  />
                }
                label="Depósito central"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.virtualWarehouse ?? false}
                    onChange={(e) => setForm((p) => ({ ...p, virtualWarehouse: e.target.checked }))}
                  />
                }
                label="Virtual"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.blockedForMovement ?? false}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, blockedForMovement: e.target.checked }))
                    }
                  />
                }
                label="Bloqueado para movimentação"
              />
            </Stack>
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
