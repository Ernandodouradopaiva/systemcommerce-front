import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Box,
  Button,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import {
  formatDateTime,
  localInputToIso,
  MOVEMENT_TYPE_OPTIONS,
  movementTypeLabel,
} from '@/inventory/inventoryLabels';
import type { InventoryMovement, MovementType } from '@/inventory/types';
import { useInventoryMovementsQuery } from '@/inventory/useInventory';
import { useProductsQuery } from '@/products/useProducts';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatQuantity } from '@/utils/format';

export function InventoryMovementsPage() {
  const { showError } = useGlobalError();
  const { currentStoreId } = useCurrentStore();
  const [searchParams] = useSearchParams();
  const initialProductId = searchParams.get('productId') ?? '';

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [productId, setProductId] = useState(initialProductId);
  const [type, setType] = useState<MovementType | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [applied, setApplied] = useState({
    productId: initialProductId,
    type: '' as MovementType | '',
    from: '',
    to: '',
  });

  const productsQuery = useProductsQuery({ page: 0, size: 100, status: 'ACTIVE' });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      productId: applied.productId,
      type: applied.type,
      from: localInputToIso(applied.from),
      to: localInputToIso(applied.to),
      storeId: currentStoreId ?? undefined,
    }),
    [page, rowsPerPage, applied, currentStoreId],
  );

  const query = useInventoryMovementsQuery(currentStoreId, params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const columns: DataTableColumn<InventoryMovement>[] = [
    {
      id: 'date',
      label: 'Data',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      id: 'product',
      label: 'Produto',
      render: (row) => `${row.productSku} — ${row.productName}`,
    },
    {
      id: 'type',
      label: 'Tipo',
      render: (row) => movementTypeLabel(row.type),
    },
    {
      id: 'previous',
      label: 'Saldo anterior',
      align: 'right',
      render: (row) => formatQuantity(row.previousBalance),
    },
    {
      id: 'quantity',
      label: 'Quantidade',
      align: 'right',
      render: (row) => formatQuantity(row.quantity),
    },
    {
      id: 'new',
      label: 'Saldo posterior',
      align: 'right',
      render: (row) => formatQuantity(row.newBalance),
    },
    {
      id: 'origin',
      label: 'Origem',
      render: (row) => row.origin ?? '—',
    },
    {
      id: 'reason',
      label: 'Motivo',
      render: (row) =>
        row.adjustmentReasonDescription ?? row.reason ?? row.observation ?? '—',
    },
    {
      id: 'user',
      label: 'Usuário',
      render: (row) => row.userName ?? '—',
    },
  ];

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        gap={2}
      >
        <Box>
          <Typography variant="h4">Histórico de movimentações</Typography>
          <Typography color="text.secondary">
            Registros imutáveis da API. Filtros de produto, tipo e período são server-side.
          </Typography>
        </Box>
        <Button component={RouterLink} to="/inventory" variant="outlined">
          Voltar ao estoque
        </Button>
      </Stack>

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({ productId, type, from, to });
        }}
        onClear={() => {
          setProductId('');
          setType('');
          setFrom('');
          setTo('');
          setPage(0);
          setApplied({ productId: '', type: '', from: '', to: '' });
        }}
      >
        <FormControl sx={{ minWidth: 220 }}>
          <InputLabel id="movement-product-filter">Produto</InputLabel>
          <Select
            labelId="movement-product-filter"
            label="Produto"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            inputProps={{ 'aria-label': 'Filtrar por produto' }}
          >
            <MenuItem value="">Todos</MenuItem>
            {(productsQuery.data?.data ?? []).map((product) => (
              <MenuItem key={product.id} value={product.id}>
                {product.sku} — {product.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="movement-type-filter">Tipo</InputLabel>
          <Select
            labelId="movement-type-filter"
            label="Tipo"
            value={type}
            onChange={(event) => setType(event.target.value as MovementType | '')}
            inputProps={{ 'aria-label': 'Filtrar por tipo' }}
          >
            <MenuItem value="">Todos</MenuItem>
            {MOVEMENT_TYPE_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="De"
          type="datetime-local"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ 'aria-label': 'Período de' }}
        />
        <TextField
          label="Até"
          type="datetime-local"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ 'aria-label': 'Período até' }}
        />
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando movimentações..." />
      ) : (
        <DataTable
          ariaLabel="Histórico de movimentações"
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
    </Stack>
  );
}
