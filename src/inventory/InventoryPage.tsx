import AddIcon from '@mui/icons-material/Add';

import HistoryIcon from '@mui/icons-material/History';

import TuneIcon from '@mui/icons-material/Tune';

import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import {

  Alert,

  Box,

  Button,

  Chip,

  FormControl,

  FormControlLabel,

  InputLabel,

  MenuItem,

  Select,

  Stack,

  Switch,

  TextField,

  Typography,

} from '@mui/material';

import { useEffect, useMemo, useState } from 'react';

import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { CanAccess } from '@/auth/CanAccess';

import { DataTable, type DataTableColumn } from '@/components/DataTable';

import { FilterBar } from '@/components/FilterBar';

import { useGlobalError } from '@/components/GlobalErrorProvider';

import { InlineLoader } from '@/components/InlineLoader';

import { ServerPagination } from '@/components/ServerPagination';

import { formatDateTime } from '@/inventory/inventoryLabels';

import type { InventoryBalance } from '@/inventory/types';

import { useInventoryQuery } from '@/inventory/useInventory';

import { useCurrentStore } from '@/storeContext/StoreContext';

import { StoreSelector } from '@/storeContext/StoreSelector';

import { useSaleWarehousesQuery } from '@/sales/useSales';

import { PERMISSIONS } from '@/types/permissions';

import { formatQuantity } from '@/utils/format';



function BalanceChips({ row }: { row: InventoryBalance }) {

  return (

    <Stack direction="row" gap={0.5} flexWrap="wrap" useFlexGap>

      <Chip size="small" color="success" variant="outlined" label={`Disp. ${formatQuantity(row.availableQuantity)}`} />

      {row.reservedQuantity > 0 ? (

        <Chip size="small" color="info" variant="outlined" label={`Res. ${formatQuantity(row.reservedQuantity)}`} />

      ) : null}

      {row.blockedQuantity > 0 ? (

        <Chip size="small" color="default" variant="outlined" label={`Bloq. ${formatQuantity(row.blockedQuantity)}`} />

      ) : null}

      {row.inTransitQuantity > 0 ? (

        <Chip

          size="small"

          color="secondary"

          variant="outlined"

          label={`Trâns. ${formatQuantity(row.inTransitQuantity)}`}

        />

      ) : null}

      {row.stockBelowMinimum ? (

        <Chip size="small" color="warning" icon={<WarningAmberIcon />} label="Abaixo mín." />

      ) : null}

    </Stack>

  );

}



export function InventoryPage() {

  const navigate = useNavigate();

  const { showError } = useGlobalError();

  const { currentStoreId, isConsolidated } = useCurrentStore();

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [search, setSearch] = useState('');

  const [warehouseId, setWarehouseId] = useState('');

  const [belowMinimumOnly, setBelowMinimumOnly] = useState(false);

  const [applied, setApplied] = useState({ search: '', warehouseId: '', belowMinimum: false });



  const storeId = isConsolidated ? null : currentStoreId;

  const warehousesQuery = useSaleWarehousesQuery(storeId ?? undefined);



  const params = useMemo(

    () => ({

      page,

      size: rowsPerPage,

      search: applied.search,

      warehouseId: applied.warehouseId || undefined,

      belowMinimum: applied.belowMinimum || undefined,

    }),

    [page, rowsPerPage, applied],

  );



  const query = useInventoryQuery(storeId, params);



  useEffect(() => {

    if (query.isError) {

      showError(query.error);

    }

  }, [query.isError, query.error, showError]);



  const columns: DataTableColumn<InventoryBalance>[] = [

    { id: 'sku', label: 'SKU', render: (row) => row.productSku },

    { id: 'name', label: 'Produto', render: (row) => row.productName },

    {

      id: 'warehouse',

      label: 'Depósito',

      render: (row) => row.warehouseCode ?? '—',

    },

    {

      id: 'balances',

      label: 'Saldos (API)',

      render: (row) => <BalanceChips row={row} />,

    },

    {

      id: 'physical',

      label: 'Físico',

      align: 'right',

      render: (row) => (

        <Typography

          component="span"

          variant="body2"

          fontWeight={row.stockBelowMinimum ? 700 : 400}

        >

          {formatQuantity(row.physicalQuantity)} {row.unitOfMeasure}

        </Typography>

      ),

    },

    {

      id: 'min',

      label: 'Mínimo',

      align: 'right',

      render: (row) => formatQuantity(row.minStock),

    },

    {

      id: 'updated',

      label: 'Atualizado em',

      render: (row) => formatDateTime(row.updatedAt),

    },

  ];



  return (

    <Stack spacing={2}>

      <Stack

        direction={{ xs: 'column', sm: 'row' }}

        justifyContent="space-between"

        alignItems={{ sm: 'flex-start' }}

        gap={2}

      >

        <Box>

          <Typography variant="h4">Estoque</Typography>

          <Typography color="text.secondary">

            Posição por loja/depósito informada pela API. O front não calcula nem altera saldo localmente.

          </Typography>

        </Box>

        <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">

          <StoreSelector />

          <Button

            component={RouterLink}

            to="/inventory/below-minimum"

            variant="outlined"

            startIcon={<WarningAmberIcon />}

          >

            Abaixo do mínimo

          </Button>

          <Button

            component={RouterLink}

            to="/inventory/movements"

            variant="outlined"

            startIcon={<HistoryIcon />}

          >

            Movimentações

          </Button>

          <CanAccess permission={PERMISSIONS.INVENTORY_MOVE}>

            <Button

              component={RouterLink}

              to="/inventory/entries"

              variant="contained"

              startIcon={<AddIcon />}

            >

              Entrada

            </Button>

          </CanAccess>

          <CanAccess permission={PERMISSIONS.INVENTORY_ADJUST}>

            <Button

              component={RouterLink}

              to="/inventory/adjustments"

              variant="contained"

              color="secondary"

              startIcon={<TuneIcon />}

            >

              Ajuste

            </Button>

          </CanAccess>

        </Stack>

      </Stack>



      {isConsolidated ? (

        <Alert severity="info">

          Selecione uma loja específica para consultar saldos por depósito. Totais consolidados por produto estão

          no cadastro ou detalhe do estoque.

        </Alert>

      ) : null}



      <FilterBar

        onApply={() => {

          setPage(0);

          setApplied({ search, warehouseId, belowMinimum: belowMinimumOnly });

        }}

        onClear={() => {

          setSearch('');

          setWarehouseId('');

          setBelowMinimumOnly(false);

          setPage(0);

          setApplied({ search: '', warehouseId: '', belowMinimum: false });

        }}

      >

        <TextField

          label="Pesquisar"

          placeholder="Nome, SKU ou código interno"

          value={search}

          onChange={(event) => setSearch(event.target.value)}

          sx={{ minWidth: 240, flex: 1 }}

          inputProps={{ 'aria-label': 'Pesquisar estoque' }}

          disabled={!storeId}

        />

        <FormControl sx={{ minWidth: 180 }} disabled={!storeId}>

          <InputLabel id="inventory-warehouse-filter">Depósito</InputLabel>

          <Select

            labelId="inventory-warehouse-filter"

            label="Depósito"

            value={warehouseId}

            onChange={(event) => setWarehouseId(event.target.value)}

            inputProps={{ 'aria-label': 'Filtrar por depósito' }}

          >

            <MenuItem value="">Todos</MenuItem>

            {(warehousesQuery.data ?? []).map((wh) => (

              <MenuItem key={wh.id} value={wh.id}>

                {wh.code} — {wh.name}

              </MenuItem>

            ))}

          </Select>

        </FormControl>

        <FormControlLabel

          control={

            <Switch

              checked={belowMinimumOnly}

              onChange={(event) => setBelowMinimumOnly(event.target.checked)}

              disabled={!storeId}

              inputProps={{ 'aria-label': 'Somente abaixo do mínimo' }}

            />

          }

          label="Somente abaixo do mínimo"

        />

      </FilterBar>



      {!storeId ? (

        <Alert severity="warning">Selecione uma loja para listar o estoque.</Alert>

      ) : query.isLoading ? (

        <InlineLoader label="Carregando estoque..." />

      ) : (

        <DataTable

          ariaLabel="Posição atual de estoque"

          columns={columns}

          rows={query.data?.data ?? []}

          rowKey={(row) => row.inventoryId}

          highlightRow={(row) => row.stockBelowMinimum}

          onRowClick={(row) => navigate(`/inventory/products/${row.productId}`)}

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



