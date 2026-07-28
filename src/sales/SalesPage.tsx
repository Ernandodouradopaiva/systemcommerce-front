import AddIcon from '@mui/icons-material/Add';

import {

  Alert,

  Box,

  Button,

  Chip,

  Dialog,

  DialogActions,

  DialogContent,

  DialogTitle,

  FormControl,

  InputLabel,

  MenuItem,

  Select,

  Stack,

  TextField,

  Typography,

} from '@mui/material';

import { useEffect, useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import { CanAccess } from '@/auth/CanAccess';

import { DataTable, type DataTableColumn } from '@/components/DataTable';

import { FilterBar } from '@/components/FilterBar';

import { useGlobalError } from '@/components/GlobalErrorProvider';

import { InlineLoader } from '@/components/InlineLoader';

import { ServerPagination } from '@/components/ServerPagination';

import { formatDateTime } from '@/inventory/inventoryLabels';

import {

  SALE_CHANNEL_OPTIONS,

  SALE_STATUS_OPTIONS,

  saleChannelLabel,

  saleStatusColor,

  saleStatusLabel,

} from '@/sales/saleLabels';

import type { Sale, SaleChannel, SaleStatus } from '@/sales/types';

import {

  useCreateSaleDraftMutation,

  useSaleSellersQuery,

  useSaleWarehousesQuery,

  useSalesQuery,

} from '@/sales/useSales';

import { useCurrentStore } from '@/storeContext/StoreContext';

import { StoreSelector } from '@/storeContext/StoreSelector';

import { PERMISSIONS } from '@/types/permissions';

import { formatMoney } from '@/utils/format';



export function SalesPage() {

  const navigate = useNavigate();

  const { showError, showMessage } = useGlobalError();

  const { currentStoreId, isConsolidated } = useCurrentStore();

  const createMutation = useCreateSaleDraftMutation();



  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(20);

  const [saleNumber, setSaleNumber] = useState('');

  const [status, setStatus] = useState<SaleStatus | ''>('');

  const [channel, setChannel] = useState<SaleChannel | ''>('');

  const [sellerProfileId, setSellerProfileId] = useState('');

  const [from, setFrom] = useState('');

  const [to, setTo] = useState('');

  const [search, setSearch] = useState('');

  const [applied, setApplied] = useState({

    saleNumber: '',

    status: '' as SaleStatus | '',

    channel: '' as SaleChannel | '',

    sellerProfileId: '',

    from: '',

    to: '',

    search: '',

  });

  const [newSaleOpen, setNewSaleOpen] = useState(false);

  const [newWarehouseId, setNewWarehouseId] = useState('');

  const [newSellerProfileId, setNewSellerProfileId] = useState('');



  const listStoreId = isConsolidated ? null : currentStoreId;

  const sellersQuery = useSaleSellersQuery(listStoreId ?? undefined);

  const warehousesQuery = useSaleWarehousesQuery(listStoreId ?? undefined);



  const params = useMemo(

    () => ({

      page,

      size: rowsPerPage,

      consolidated: isConsolidated,

      storeId: listStoreId ?? undefined,

      saleNumber: applied.saleNumber,

      status: applied.status,

      channel: applied.channel,

      sellerProfileId: applied.sellerProfileId || undefined,

      from: applied.from || undefined,

      to: applied.to || undefined,

      search: applied.search,

    }),

    [page, rowsPerPage, applied, isConsolidated, listStoreId],

  );



  const query = useSalesQuery(listStoreId, params);



  useEffect(() => {

    if (query.isError) {

      showError(query.error);

    }

  }, [query.isError, query.error, showError]);



  const columns: DataTableColumn<Sale>[] = [

    { id: 'saleNumber', label: 'Número', render: (row) => row.saleNumber },

    {

      id: 'store',

      label: 'Loja',

      render: (row) => row.storeCode ?? '—',

    },

    {

      id: 'channel',

      label: 'Canal',

      render: (row) => (

        <Chip

          size="small"

          label={saleChannelLabel(row.channel)}

          color={row.channel === 'POS' ? 'secondary' : 'default'}

          variant="outlined"

        />

      ),

    },

    {

      id: 'saleDate',

      label: 'Data',

      render: (row) => formatDateTime(row.saleDate),

    },

    {

      id: 'customer',

      label: 'Cliente',

      render: (row) => row.customerName ?? '—',

    },

    {

      id: 'seller',

      label: 'Vendedor',

      render: (row) => row.sellerProfileName ?? row.sellerName,

    },

    {

      id: 'status',

      label: 'Status',

      render: (row) => (

        <Chip size="small" label={saleStatusLabel(row.status)} color={saleStatusColor(row.status)} />

      ),

    },

    {

      id: 'total',

      label: 'Total',

      align: 'right',

      render: (row) => formatMoney(row.totalAmount),

    },

  ];



  const startNewSale = async () => {

    if (!currentStoreId || isConsolidated) {

      showMessage('Selecione uma loja para criar venda', 'warning');

      return;

    }

    const warehouses = warehousesQuery.data ?? [];

    if (warehouses.length === 0) {

      showMessage('Nenhum depósito disponível para venda nesta loja', 'warning');

      return;

    }

    if (warehouses.length === 1) {

      await createDraft(currentStoreId, warehouses[0]!.id, '');

      return;

    }

    setNewWarehouseId(warehouses[0]?.id ?? '');

    setNewSellerProfileId('');

    setNewSaleOpen(true);

  };



  const createDraft = async (storeId: string, warehouseId: string, sellerId: string) => {

    try {

      const sale = await createMutation.mutateAsync({

        storeId,

        warehouseId,

        sellerProfileId: sellerId || null,

        customerId: null,

        notes: null,

      });

      showMessage(`Rascunho ${sale.saleNumber} criado`, 'success');

      setNewSaleOpen(false);

      navigate(`/sales/${sale.id}/edit`);

    } catch (error) {

      showError(error);

    }

  };



  return (

    <Stack spacing={2}>

      <Stack

        direction={{ xs: 'column', sm: 'row' }}

        justifyContent="space-between"

        alignItems={{ sm: 'center' }}

        gap={2}

      >

        <Box>

          <Typography variant="h4">Vendas</Typography>

          <Typography color="text.secondary">

            ERP e PDV compartilham a mesma tabela de vendas — totais e estoque vêm da API.

          </Typography>

        </Box>

        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">

          <StoreSelector />

          <CanAccess permission={PERMISSIONS.SALE_CREATE}>

            <Button

              variant="contained"

              startIcon={<AddIcon />}

              onClick={() => void startNewSale()}

              disabled={createMutation.isPending || isConsolidated || !currentStoreId}

            >

              Nova venda

            </Button>

          </CanAccess>

        </Stack>

      </Stack>



      {isConsolidated ? (

        <Alert severity="info">Visão consolidada — vendas de todas as lojas autorizadas.</Alert>

      ) : null}



      <FilterBar

        onApply={() => {

          setPage(0);

          setApplied({ saleNumber, status, channel, sellerProfileId, from, to, search });

        }}

        onClear={() => {

          setSaleNumber('');

          setStatus('');

          setChannel('');

          setSellerProfileId('');

          setFrom('');

          setTo('');

          setSearch('');

          setPage(0);

          setApplied({

            saleNumber: '',

            status: '',

            channel: '',

            sellerProfileId: '',

            from: '',

            to: '',

            search: '',

          });

        }}

      >

        <TextField

          label="Pesquisar"

          placeholder="Número, cliente ou observação"

          value={search}

          onChange={(event) => setSearch(event.target.value)}

          sx={{ minWidth: 240, flex: 1 }}

          inputProps={{ 'aria-label': 'Pesquisar vendas' }}

        />

        <TextField

          label="Número"

          value={saleNumber}

          onChange={(event) => setSaleNumber(event.target.value)}

          sx={{ minWidth: 140 }}

          inputProps={{ 'aria-label': 'Filtrar por número da venda' }}

        />

        <FormControl sx={{ minWidth: 160 }} disabled={isConsolidated || !listStoreId}>

          <InputLabel id="sale-seller-filter">Vendedor</InputLabel>

          <Select

            labelId="sale-seller-filter"

            label="Vendedor"

            value={sellerProfileId}

            onChange={(event) => setSellerProfileId(event.target.value)}

            inputProps={{ 'aria-label': 'Filtrar por vendedor' }}

          >

            <MenuItem value="">Todos</MenuItem>

            {(sellersQuery.data ?? []).map((seller) => (

              <MenuItem key={seller.id} value={seller.id}>

                {seller.sellerCode} — {seller.employeeName}

              </MenuItem>

            ))}

          </Select>

        </FormControl>

        <FormControl sx={{ minWidth: 160 }}>

          <InputLabel id="sale-channel-filter">Canal</InputLabel>

          <Select

            labelId="sale-channel-filter"

            label="Canal"

            value={channel}

            onChange={(event) => setChannel(event.target.value as SaleChannel | '')}

            inputProps={{ 'aria-label': 'Filtrar por canal' }}

          >

            <MenuItem value="">Todos (ERP + PDV)</MenuItem>

            {SALE_CHANNEL_OPTIONS.map((option) => (

              <MenuItem key={option.value} value={option.value}>

                {option.label}

              </MenuItem>

            ))}

          </Select>

        </FormControl>

        <FormControl sx={{ minWidth: 180 }}>

          <InputLabel id="sale-status-filter">Status</InputLabel>

          <Select

            labelId="sale-status-filter"

            label="Status"

            value={status}

            onChange={(event) => setStatus(event.target.value as SaleStatus | '')}

            inputProps={{ 'aria-label': 'Filtrar por status' }}

          >

            <MenuItem value="">Todos</MenuItem>

            {SALE_STATUS_OPTIONS.map((option) => (

              <MenuItem key={option.value} value={option.value}>

                {option.label}

              </MenuItem>

            ))}

          </Select>

        </FormControl>

        <TextField

          label="De"

          type="date"

          value={from}

          onChange={(event) => setFrom(event.target.value)}

          InputLabelProps={{ shrink: true }}

          sx={{ minWidth: 150 }}

          inputProps={{ 'aria-label': 'Data inicial' }}

        />

        <TextField

          label="Até"

          type="date"

          value={to}

          onChange={(event) => setTo(event.target.value)}

          InputLabelProps={{ shrink: true }}

          sx={{ minWidth: 150 }}

          inputProps={{ 'aria-label': 'Data final' }}

        />

      </FilterBar>



      {query.isLoading ? <InlineLoader label="Carregando vendas..." /> : null}



      {!query.isLoading ? (

        <>

          <DataTable

            ariaLabel="Lista de vendas"

            columns={columns}

            rows={query.data?.data ?? []}

            rowKey={(row) => row.id}

            onRowClick={(row) =>

              navigate(row.canEdit ? `/sales/${row.id}/edit` : `/sales/${row.id}`)

            }

            emptyMessage="Nenhuma venda encontrada."

          />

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

        </>

      ) : null}



      <Dialog open={newSaleOpen} onClose={() => setNewSaleOpen(false)} maxWidth="xs" fullWidth>

        <DialogTitle>Nova venda — loja e depósito</DialogTitle>

        <DialogContent>

          <Stack spacing={2} sx={{ pt: 1 }}>

            <Typography variant="body2" color="text.secondary">

              A API exige loja e depósito para abrir o rascunho.

            </Typography>

            <FormControl fullWidth>

              <InputLabel id="new-sale-warehouse">Depósito</InputLabel>

              <Select

                labelId="new-sale-warehouse"

                label="Depósito"

                value={newWarehouseId}

                onChange={(event) => setNewWarehouseId(event.target.value)}

              >

                {(warehousesQuery.data ?? []).map((wh) => (

                  <MenuItem key={wh.id} value={wh.id}>

                    {wh.code} — {wh.name}

                  </MenuItem>

                ))}

              </Select>

            </FormControl>

            <FormControl fullWidth>

              <InputLabel id="new-sale-seller">Vendedor (opcional)</InputLabel>

              <Select

                labelId="new-sale-seller"

                label="Vendedor (opcional)"

                value={newSellerProfileId}

                onChange={(event) => setNewSellerProfileId(event.target.value)}

              >

                <MenuItem value="">Padrão da loja</MenuItem>

                {(sellersQuery.data ?? []).map((seller) => (

                  <MenuItem key={seller.id} value={seller.id}>

                    {seller.sellerCode} — {seller.employeeName}

                  </MenuItem>

                ))}

              </Select>

            </FormControl>

          </Stack>

        </DialogContent>

        <DialogActions>

          <Button onClick={() => setNewSaleOpen(false)}>Cancelar</Button>

          <Button

            variant="contained"

            disabled={!newWarehouseId || !currentStoreId || createMutation.isPending}

            onClick={() => void createDraft(currentStoreId!, newWarehouseId, newSellerProfileId)}

          >

            Criar rascunho

          </Button>

        </DialogActions>

      </Dialog>

    </Stack>

  );

}


