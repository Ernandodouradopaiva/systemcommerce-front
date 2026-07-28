import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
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
  Tab,
  Tabs,
  TextField,
  Tooltip,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';
import { blankToNull } from '@/utils/masks';
import { ROUNDING_MODE_LABELS, type RoundingModeOption, type UnitConversion, type UnitOfMeasure, type UomStatus } from '@/uom/types';
import {
  useActivateUomMutation,
  useCreateUnitConversionMutation,
  useCreateUomMutation,
  useDeleteUnitConversionMutation,
  useInactivateUomMutation,
  useUnitConversionsQuery,
  useUnitsOfMeasureQuery,
  useUpdateUomMutation,
} from '@/uom/useUom';

type FormState = {
  id: string | null;
  code: string;
  name: string;
  description: string;
  symbol: string;
  precisionScale: string;
};

const emptyForm: FormState = {
  id: null,
  code: '',
  name: '',
  description: '',
  symbol: '',
  precisionScale: '0',
};

function UnitsTab() {
  const { currentOrganizationId } = useCurrentStore();
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [status, setStatus] = useState<UomStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({ status: '' as UomStatus | '', search: '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, status: applied.status, search: applied.search }),
    [page, rowsPerPage, applied],
  );

  const query = useUnitsOfMeasureQuery(params);
  const createMutation = useCreateUomMutation();
  const updateMutation = useUpdateUomMutation();
  const activateMutation = useActivateUomMutation();
  const inactivateMutation = useInactivateUomMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openCreate = () => {
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (unit: UnitOfMeasure) => {
    setForm({
      id: unit.id,
      code: unit.code,
      name: unit.name,
      description: unit.description ?? '',
      symbol: unit.symbol ?? '',
      precisionScale: String(unit.precisionScale ?? 0),
    });
    setDialogOpen(true);
  };

  const onSave = async () => {
    const payload = {
      organizationId: currentOrganizationId,
      code: form.code.trim(),
      name: form.name.trim(),
      description: blankToNull(form.description),
      symbol: blankToNull(form.symbol),
      precisionScale: form.precisionScale ? Number(form.precisionScale) : 0,
    };
    try {
      if (form.id) {
        await updateMutation.mutateAsync({ id: form.id, payload });
        showMessage('Unidade de medida atualizada com sucesso', 'success');
      } else {
        await createMutation.mutateAsync(payload);
        showMessage('Unidade de medida criada com sucesso', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const onToggleStatus = async (unit: UnitOfMeasure) => {
    try {
      if (unit.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(unit.id);
        showMessage('Unidade inativada', 'success');
      } else {
        await activateMutation.mutateAsync(unit.id);
        showMessage('Unidade ativada', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<UnitOfMeasure>[] = [
    { id: 'code', label: 'Código', render: (row) => row.code },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'symbol', label: 'Símbolo', render: (row) => row.symbol ?? '—' },
    {
      id: 'precision',
      label: 'Casas decimais',
      align: 'right',
      render: (row) => row.precisionScale ?? 0,
    },
    { id: 'system', label: 'Unidade de sistema', render: (row) => (row.systemUnit ? 'Sim' : 'Não') },
    { id: 'status', label: 'Situação', render: (row) => <StatusChip status={row.status} /> },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
            <Tooltip title="Editar">
              <IconButton size="small" onClick={() => openEdit(row)} disabled={row.systemUnit}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </CanAccess>
          <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
            <Button size="small" disabled={row.systemUnit} onClick={() => void onToggleStatus(row)}>
              {row.status === 'ACTIVE' ? 'Inativar' : 'Ativar'}
            </Button>
          </CanAccess>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({ status, search });
        }}
        onClear={() => {
          setStatus('');
          setSearch('');
          setPage(0);
          setApplied({ status: '', search: '' });
        }}
      >
        <TextField
          label="Pesquisar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 220, flex: 1 }}
        />
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="uom-status-filter">Situação</InputLabel>
          <Select
            labelId="uom-status-filter"
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as UomStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
        <Box flexGrow={1} />
        <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Nova unidade
          </Button>
        </CanAccess>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando unidades de medida..." />
      ) : (
        <DataTable
          ariaLabel="Lista de unidades de medida"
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
        <DialogTitle>{form.id ? 'Editar unidade de medida' : 'Nova unidade de medida'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              disabled={Boolean(form.id)}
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
            <Stack direction="row" spacing={2}>
              <TextField
                label="Símbolo"
                value={form.symbol}
                onChange={(e) => setForm((p) => ({ ...p, symbol: e.target.value }))}
                sx={{ width: 160 }}
              />
              <TextField
                label="Casas decimais"
                type="number"
                value={form.precisionScale}
                onChange={(e) => setForm((p) => ({ ...p, precisionScale: e.target.value }))}
                inputProps={{ min: 0, max: 8 }}
                sx={{ width: 160 }}
              />
            </Stack>
            <TextField
              label="Descrição"
              value={form.description}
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
            disabled={
              !form.code.trim() ||
              !form.name.trim() ||
              createMutation.isPending ||
              updateMutation.isPending
            }
            onClick={() => void onSave()}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

type ConversionFormState = {
  fromUnitId: string;
  toUnitId: string;
  factor: string;
  roundingMode: RoundingModeOption;
};

const emptyConversionForm: ConversionFormState = {
  fromUnitId: '',
  toUnitId: '',
  factor: '',
  roundingMode: 'HALF_UP',
};

function ConversionsTab() {
  const { currentOrganizationId } = useCurrentStore();
  const { showError, showMessage } = useGlobalError();
  const unitsQuery = useUnitsOfMeasureQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const conversionsQuery = useUnitConversionsQuery();
  const createMutation = useCreateUnitConversionMutation();
  const deleteMutation = useDeleteUnitConversionMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ConversionFormState>(emptyConversionForm);
  const [deleteTarget, setDeleteTarget] = useState<UnitConversion | null>(null);

  useEffect(() => {
    if (conversionsQuery.isError) showError(conversionsQuery.error);
  }, [conversionsQuery.isError, conversionsQuery.error, showError]);

  const units = unitsQuery.data?.data ?? [];

  const onSave = async () => {
    try {
      await createMutation.mutateAsync({
        organizationId: currentOrganizationId,
        fromUnitId: form.fromUnitId,
        toUnitId: form.toUnitId,
        factor: Number(form.factor),
        roundingMode: form.roundingMode,
      });
      showMessage('Conversão criada com sucesso', 'success');
      setDialogOpen(false);
      setForm(emptyConversionForm);
    } catch (error) {
      showError(error);
    }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showMessage('Conversão removida', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteTarget(null);
    }
  };

  const columns: DataTableColumn<UnitConversion>[] = [
    { id: 'from', label: 'De', render: (row) => row.fromUnitCode },
    { id: 'to', label: 'Para', render: (row) => row.toUnitCode },
    { id: 'factor', label: 'Fator', align: 'right', render: (row) => row.factor },
    {
      id: 'rounding',
      label: 'Arredondamento',
      render: (row) => ROUNDING_MODE_LABELS[row.roundingMode] ?? row.roundingMode,
    },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
          <Tooltip title="Remover">
            <IconButton size="small" onClick={() => setDeleteTarget(row)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Nova conversão
          </Button>
        </CanAccess>
      </Stack>

      {conversionsQuery.isLoading ? (
        <InlineLoader label="Carregando conversões..." />
      ) : (
        <DataTable
          ariaLabel="Lista de conversões de unidade"
          columns={columns}
          rows={conversionsQuery.data?.data ?? []}
          rowKey={(row) => row.id}
        />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nova conversão de unidade</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel id="conversion-from">Unidade de origem</InputLabel>
              <Select
                labelId="conversion-from"
                label="Unidade de origem"
                value={form.fromUnitId}
                onChange={(e) => setForm((p) => ({ ...p, fromUnitId: e.target.value }))}
              >
                {units.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>
                    {unit.code} — {unit.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="conversion-to">Unidade de destino</InputLabel>
              <Select
                labelId="conversion-to"
                label="Unidade de destino"
                value={form.toUnitId}
                onChange={(e) => setForm((p) => ({ ...p, toUnitId: e.target.value }))}
              >
                {units.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>
                    {unit.code} — {unit.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Fator de conversão"
              type="number"
              value={form.factor}
              onChange={(e) => setForm((p) => ({ ...p, factor: e.target.value }))}
              helperText="1 unidade de origem = fator × unidade de destino"
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="conversion-rounding">Arredondamento</InputLabel>
              <Select
                labelId="conversion-rounding"
                label="Arredondamento"
                value={form.roundingMode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, roundingMode: e.target.value as RoundingModeOption }))
                }
              >
                {Object.entries(ROUNDING_MODE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!form.fromUnitId || !form.toUnitId || !form.factor || createMutation.isPending}
            onClick={() => void onSave()}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Remover conversão"
        description="Confirma a remoção desta conversão de unidade?"
        confirmLabel="Remover"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void onDelete()}
      />
    </Stack>
  );
}

export function UnitsOfMeasurePage() {
  const [tab, setTab] = useState(0);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Unidades de medida"
        description="Unidades usadas em estoque, compras e vendas, com conversões entre si."
      />
      <Tabs value={tab} onChange={(_, value) => setTab(value)}>
        <Tab label="Unidades" />
        <Tab label="Conversões" />
      </Tabs>
      {tab === 0 ? <UnitsTab /> : <ConversionsTab />}
    </Stack>
  );
}
