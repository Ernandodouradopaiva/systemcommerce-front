import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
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
import {
  ROUNDING_MODE_LABELS,
  type RoundingModeOption,
  type UnitConversion,
  type UnitConversionPayload,
  type UnitOfMeasure,
  type UnitOfMeasurePayload,
  type UomStatus,
} from '@/uom/types';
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
import { PERMISSIONS } from '@/types/permissions';
import { formatQuantity } from '@/utils/format';

const emptyForm: UnitOfMeasurePayload = { code: '', name: '', description: '', symbol: '', precisionScale: 2 };

const emptyConversionForm = { fromUnitId: '', toUnitId: '', factor: '', roundingMode: 'HALF_UP' as RoundingModeOption };

export function UomPage() {
  const { showError, showMessage } = useGlobalError();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<UomStatus | ''>('');
  const [applied, setApplied] = useState({ search: '', status: '' as UomStatus | '' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<UnitOfMeasure | null>(null);
  const [form, setForm] = useState<UnitOfMeasurePayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const [conversionForm, setConversionForm] = useState(emptyConversionForm);
  const [conversionError, setConversionError] = useState<string | null>(null);
  const [simulateForm, setSimulateForm] = useState({ fromUnitId: '', toUnitId: '', quantity: '' });
  const [simulateResult, setSimulateResult] = useState<number | null>(null);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: applied.search, status: applied.status }),
    [page, rowsPerPage, applied],
  );
  const query = useUnitsOfMeasureQuery(params);
  const createMutation = useCreateUomMutation();
  const updateMutation = useUpdateUomMutation();
  const activateMutation = useActivateUomMutation();
  const inactivateMutation = useInactivateUomMutation();

  const conversionsQuery = useUnitConversionsQuery();
  const createConversionMutation = useCreateUnitConversionMutation();
  const deleteConversionMutation = useDeleteUnitConversionMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  useEffect(() => {
    if (conversionsQuery.isError) showError(conversionsQuery.error);
  }, [conversionsQuery.isError, conversionsQuery.error, showError]);

  const units = query.data?.data ?? [];

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: UnitOfMeasure) => {
    setEditing(item);
    setForm({
      code: item.code,
      name: item.name,
      description: item.description ?? '',
      symbol: item.symbol ?? '',
      precisionScale: item.precisionScale ?? 2,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const onSubmit = async () => {
    setFormError(null);
    const payload: UnitOfMeasurePayload = {
      code: form.code?.trim(),
      name: form.name.trim(),
      description: form.description?.trim() || null,
      symbol: form.symbol?.trim() || null,
      precisionScale: form.precisionScale ?? 2,
    };
    if (!payload.name || (!editing && !payload.code)) {
      setFormError('Informe código e nome.');
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
        showMessage('Unidade de medida atualizada', 'success');
      } else {
        await createMutation.mutateAsync(payload);
        showMessage('Unidade de medida criada', 'success');
      }
      setDialogOpen(false);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar a unidade de medida.');
    }
  };

  const toggleStatus = async (item: UnitOfMeasure) => {
    try {
      if (item.status === 'ACTIVE') {
        await inactivateMutation.mutateAsync(item.id);
        showMessage('Unidade inativada', 'success');
      } else {
        await activateMutation.mutateAsync(item.id);
        showMessage('Unidade ativada', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  const onCreateConversion = async () => {
    setConversionError(null);
    const factor = Number(conversionForm.factor);
    if (!conversionForm.fromUnitId || !conversionForm.toUnitId || !factor || factor <= 0) {
      setConversionError('Selecione as unidades e informe um fator maior que zero.');
      return;
    }
    const payload: UnitConversionPayload = {
      fromUnitId: conversionForm.fromUnitId,
      toUnitId: conversionForm.toUnitId,
      factor,
      roundingMode: conversionForm.roundingMode,
    };
    try {
      await createConversionMutation.mutateAsync(payload);
      showMessage('Conversão criada', 'success');
      setConversionForm(emptyConversionForm);
    } catch (error) {
      showError(error);
      setConversionError('Não foi possível criar a conversão.');
    }
  };

  const onDeleteConversion = async (id: string) => {
    try {
      await deleteConversionMutation.mutateAsync(id);
      showMessage('Conversão removida', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const onSimulate = async () => {
    setSimulateResult(null);
    const quantity = Number(simulateForm.quantity);
    if (!simulateForm.fromUnitId || !simulateForm.toUnitId || Number.isNaN(quantity)) {
      showError(new Error('Selecione as unidades e informe uma quantidade válida.'));
      return;
    }
    try {
      const { unitConversionsApi } = await import('@/uom/uomApi');
      const response = await unitConversionsApi.simulate({
        fromUnitId: simulateForm.fromUnitId,
        toUnitId: simulateForm.toUnitId,
        quantity,
      });
      setSimulateResult(response.data.data.convertedQuantity);
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<UnitOfMeasure>[] = [
    { id: 'code', label: 'Código', render: (row) => row.code },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'symbol', label: 'Símbolo', render: (row) => row.symbol ?? '—' },
    { id: 'precision', label: 'Casas decimais', align: 'right', render: (row) => row.precisionScale ?? 0 },
    { id: 'system', label: 'Do sistema', render: (row) => (row.systemUnit ? 'Sim' : 'Não') },
    { id: 'status', label: 'Situação', render: (row) => <StatusChip status={row.status} /> },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
          <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                openEdit(row);
              }}
              aria-label="Editar unidade"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            {!row.systemUnit ? (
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
            ) : null}
          </CanAccess>
        </Stack>
      ),
    },
  ];

  const conversionColumns: DataTableColumn<UnitConversion>[] = [
    { id: 'from', label: 'De', render: (row) => row.fromUnitCode },
    { id: 'to', label: 'Para', render: (row) => row.toUnitCode },
    { id: 'factor', label: 'Fator', align: 'right', render: (row) => formatQuantity(row.factor) },
    { id: 'rounding', label: 'Arredondamento', render: (row) => ROUNDING_MODE_LABELS[row.roundingMode] },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              void onDeleteConversion(row.id);
            }}
            aria-label="Remover conversão"
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Unidades de medida"
        description="Cadastro de unidades de medida e conversões utilizadas por produtos, compras e vendas."
        actions={
          <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              Nova unidade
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
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando unidades de medida..." />
      ) : (
        <DataTable
          ariaLabel="Lista de unidades de medida"
          columns={columns}
          rows={units}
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

      <Divider />

      <Box>
        <Typography variant="h5" mb={1}>
          Conversões entre unidades
        </Typography>
        <Typography color="text.secondary" mb={2}>
          O fator informado converte 1 unidade de origem em X unidades de destino. O cálculo oficial de
          conversão é feito pela API.
        </Typography>

        <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mb={2} alignItems={{ md: 'flex-end' }}>
            {conversionError ? (
              <Typography color="error.main" variant="body2">
                {conversionError}
              </Typography>
            ) : null}
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="conversion-from">Unidade origem</InputLabel>
              <Select
                labelId="conversion-from"
                label="Unidade origem"
                value={conversionForm.fromUnitId}
                onChange={(e) => setConversionForm((p) => ({ ...p, fromUnitId: e.target.value }))}
              >
                {units.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.code} — {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="conversion-to">Unidade destino</InputLabel>
              <Select
                labelId="conversion-to"
                label="Unidade destino"
                value={conversionForm.toUnitId}
                onChange={(e) => setConversionForm((p) => ({ ...p, toUnitId: e.target.value }))}
              >
                {units.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.code} — {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Fator"
              type="number"
              value={conversionForm.factor}
              onChange={(e) => setConversionForm((p) => ({ ...p, factor: e.target.value }))}
              sx={{ width: 140 }}
              inputProps={{ min: 0, step: '0.0001' }}
            />
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="conversion-rounding">Arredondamento</InputLabel>
              <Select
                labelId="conversion-rounding"
                label="Arredondamento"
                value={conversionForm.roundingMode}
                onChange={(e) =>
                  setConversionForm((p) => ({ ...p, roundingMode: e.target.value as RoundingModeOption }))
                }
              >
                {Object.entries(ROUNDING_MODE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              disabled={createConversionMutation.isPending}
              onClick={() => void onCreateConversion()}
            >
              Adicionar
            </Button>
          </Stack>
        </CanAccess>

        {conversionsQuery.isLoading ? (
          <InlineLoader label="Carregando conversões..." />
        ) : (
          <DataTable
            ariaLabel="Lista de conversões"
            columns={conversionColumns}
            rows={conversionsQuery.data?.data ?? []}
            rowKey={(row) => row.id}
            emptyMessage="Nenhuma conversão cadastrada."
          />
        )}
      </Box>

      <Divider />

      <Box>
        <Typography variant="h5" mb={1}>
          Simulador de conversão
        </Typography>
        <Typography color="text.secondary" mb={2}>
          Simulação enviada à API — o resultado exibido é o valor oficial retornado.
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-end' }}>
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel id="simulate-from">Unidade origem</InputLabel>
            <Select
              labelId="simulate-from"
              label="Unidade origem"
              value={simulateForm.fromUnitId}
              onChange={(e) => setSimulateForm((p) => ({ ...p, fromUnitId: e.target.value }))}
            >
              {units.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.code} — {u.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel id="simulate-to">Unidade destino</InputLabel>
            <Select
              labelId="simulate-to"
              label="Unidade destino"
              value={simulateForm.toUnitId}
              onChange={(e) => setSimulateForm((p) => ({ ...p, toUnitId: e.target.value }))}
            >
              {units.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.code} — {u.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Quantidade"
            type="number"
            value={simulateForm.quantity}
            onChange={(e) => setSimulateForm((p) => ({ ...p, quantity: e.target.value }))}
            sx={{ width: 160 }}
          />
          <Button variant="outlined" onClick={() => void onSimulate()}>
            Simular
          </Button>
          {simulateResult !== null ? (
            <Typography variant="h6">Resultado: {formatQuantity(simulateResult)}</Typography>
          ) : null}
        </Stack>
      </Box>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar unidade de medida' : 'Nova unidade de medida'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {formError ? (
              <Typography color="error.main" variant="body2">
                {formError}
              </Typography>
            ) : null}
            <TextField
              label="Código"
              value={form.code ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              required
              disabled={Boolean(editing)}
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
                value={form.symbol ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, symbol: e.target.value }))}
                sx={{ width: 140 }}
              />
              <TextField
                label="Casas decimais"
                type="number"
                value={form.precisionScale ?? 2}
                onChange={(e) => setForm((p) => ({ ...p, precisionScale: Number(e.target.value) }))}
                inputProps={{ min: 0, max: 8 }}
                sx={{ width: 160 }}
              />
            </Stack>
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
