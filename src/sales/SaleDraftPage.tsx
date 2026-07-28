import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import {

  Alert,

  Autocomplete,

  Box,

  Button,

  Chip,

  Divider,

  FormControl,

  Grid,

  IconButton,

  InputLabel,

  MenuItem,

  Paper,

  Select,

  Stack,

  TextField,

  Typography,

} from '@mui/material';

import { useEffect, useMemo, useState } from 'react';

import { Link as RouterLink, Navigate, useNavigate, useParams } from 'react-router-dom';

import { CanAccess } from '@/auth/CanAccess';

import { ConfirmDialog } from '@/components/ConfirmDialog';

import { DataTable, type DataTableColumn } from '@/components/DataTable';

import { useGlobalError } from '@/components/GlobalErrorProvider';

import { InlineLoader } from '@/components/InlineLoader';

import { PageLoader } from '@/components/PageLoader';

import { useCustomersQuery } from '@/customers/useCustomers';

import type { Customer } from '@/customers/types';

import { useInventoryAvailabilityQuery } from '@/inventory/useInventory';

import { SaleTotalsSummary } from '@/sales/SaleTotalsSummary';

import { saleStatusColor, saleStatusLabel } from '@/sales/saleLabels';

import type { SaleItem } from '@/sales/types';

import type { StoreProduct } from '@/storeProducts/types';

import {

  useAddSaleItemMutation,

  useApplySaleDiscountMutation,

  useApplySaleFreightMutation,

  useConfirmSaleMutation,

  useRemoveSaleItemMutation,

  useSaleQuery,

  useSaleSellersQuery,

  useSaleStoreProductsQuery,

  useSelectSaleSellerMutation,

  useSetSaleCustomerMutation,

  useUpdateSaleItemMutation,

} from '@/sales/useSales';

import { PERMISSIONS } from '@/types/permissions';

import { formatMoney, formatQuantity } from '@/utils/format';



export function SaleDraftPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { showError, showMessage } = useGlobalError();

  const saleQuery = useSaleQuery(id);



  const [customerSearch, setCustomerSearch] = useState('');

  const [productSearch, setProductSearch] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const [quantity, setQuantity] = useState('1');

  const [discountInput, setDiscountInput] = useState('');

  const [freightInput, setFreightInput] = useState('');

  const [surchargeInput, setSurchargeInput] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);

  const [busy, setBusy] = useState(false);



  const sale = saleQuery.data;

  const storeId = sale?.storeId ?? undefined;

  const warehouseId = sale?.warehouseId ?? undefined;



  const customersQuery = useCustomersQuery({

    page: 0,

    size: 20,

    status: 'ACTIVE',

    search: customerSearch,

  });

  const productsQuery = useSaleStoreProductsQuery(storeId, productSearch, Boolean(storeId));

  const sellersQuery = useSaleSellersQuery(storeId);

  const availabilityQuery = useInventoryAvailabilityQuery(
    storeId,
    selectedProduct?.productId,
    warehouseId,
    Boolean(selectedProduct && warehouseId),
  );

  const selectSellerMutation = useSelectSaleSellerMutation(id ?? '');



  const setCustomerMutation = useSetSaleCustomerMutation(id ?? '');

  const addItemMutation = useAddSaleItemMutation(id ?? '');

  const updateItemMutation = useUpdateSaleItemMutation(id ?? '');

  const removeItemMutation = useRemoveSaleItemMutation(id ?? '');

  const discountMutation = useApplySaleDiscountMutation(id ?? '');

  const freightMutation = useApplySaleFreightMutation(id ?? '');

  const confirmMutation = useConfirmSaleMutation();



  const saleId = sale?.id;

  const discountAmount = sale?.discountAmount;

  const freightAmount = sale?.freightAmount;

  const surchargeAmount = sale?.surchargeAmount;



  useEffect(() => {

    if (saleId == null) {

      return;

    }

    setDiscountInput(String(discountAmount ?? 0));

    setFreightInput(String(freightAmount ?? 0));

    setSurchargeInput(String(surchargeAmount ?? 0));

  }, [saleId, discountAmount, freightAmount, surchargeAmount]);



  useEffect(() => {

    if (saleQuery.isError) {

      showError(saleQuery.error);

    }

  }, [saleQuery.isError, saleQuery.error, showError]);



  const selectedCustomer = useMemo(() => {

    if (!sale?.customerId) {

      return null;

    }

    const fromList = (customersQuery.data?.data ?? []).find((c) => c.id === sale.customerId);

    if (fromList) {

      return fromList;

    }

    return {

      id: sale.customerId,

      name: sale.customerName ?? sale.customerId,

      document: '',

      status: 'ACTIVE',

    } as Customer;

  }, [sale, customersQuery.data]);



  if (saleQuery.isLoading) {

    return <PageLoader label="Carregando venda..." />;

  }



  if (!sale) {

    return <Alert severity="error">Venda não encontrada.</Alert>;

  }



  if (!sale.storeId || !sale.warehouseId) {

    return (

      <Alert severity="warning">

        Venda sem loja ou depósito definido pela API. Não é possível editar neste contexto.

      </Alert>

    );

  }



  if (!sale.canEdit) {

    return <Navigate to={`/sales/${sale.id}`} replace />;

  }



  const run = async (action: () => Promise<unknown>, successMessage?: string) => {

    setBusy(true);

    try {

      await action();

      if (successMessage) {

        showMessage(successMessage, 'success');

      }

    } catch (error) {

      showError(error);

    } finally {

      setBusy(false);

    }

  };



  const onSelectCustomer = async (_: unknown, value: Customer | null) => {

    if (!value || !id) {

      return;

    }

    await run(

      () => setCustomerMutation.mutateAsync({ customerId: value.id }),

      'Cliente atualizado pela API',

    );

  };



  const onSelectSeller = async (sellerProfileId: string) => {

    if (!id || !sellerProfileId) {

      return;

    }

    await run(

      () => selectSellerMutation.mutateAsync({ sellerProfileId, reason: null }),

      'Vendedor atualizado pela API',

    );

  };



  const onAddItem = async () => {

    if (!selectedProduct || !id) {

      showMessage('Selecione um produto', 'warning');

      return;

    }

    const qty = Number(quantity);

    if (!Number.isFinite(qty) || qty <= 0) {

      showMessage('Quantidade deve ser maior que zero', 'warning');

      return;

    }

    await run(async () => {

      await addItemMutation.mutateAsync({

        productId: selectedProduct.productId,

        quantity: qty,

        unitPrice: null,

        discountAmount: 0,

        description: null,

      });

      setSelectedProduct(null);

      setProductSearch('');

      setQuantity('1');

    }, 'Item incluído — valores recalculados pela API');

  };



  const onUpdateQty = async (item: SaleItem, nextQty: string) => {

    const qty = Number(nextQty);

    if (!Number.isFinite(qty) || qty <= 0 || !id) {

      showMessage('Quantidade inválida', 'warning');

      return;

    }

    await run(

      () =>

        updateItemMutation.mutateAsync({

          itemId: item.id,

          payload: {

            productId: item.productId,

            quantity: qty,

            unitPrice: item.unitPrice,

            discountAmount: item.discountAmount,

            description: item.description,

          },

        }),

      'Quantidade atualizada pela API',

    );

  };



  const onRemoveItem = async (itemId: string) => {

    await run(() => removeItemMutation.mutateAsync(itemId), 'Item removido — totais da API');

  };



  const onApplyDiscount = async () => {

    const amount = Number(discountInput);

    if (!Number.isFinite(amount) || amount < 0) {

      showMessage('Informe um desconto válido', 'warning');

      return;

    }

    await run(

      () => discountMutation.mutateAsync({ discountAmount: amount }),

      'Desconto aplicado pela API',

    );

  };



  const onApplyFreight = async () => {

    const freight = Number(freightInput);

    const surcharge = Number(surchargeInput);

    if (!Number.isFinite(freight) || freight < 0 || !Number.isFinite(surcharge) || surcharge < 0) {

      showMessage('Informe frete/acréscimo válidos', 'warning');

      return;

    }

    await run(

      () =>

        freightMutation.mutateAsync({

          freightAmount: freight,

          surchargeAmount: surcharge,

        }),

      'Frete/acréscimo atualizados pela API',

    );

  };



  const onConfirm = async () => {

    if (!id) {

      return;

    }

    setBusy(true);

    try {

      const confirmed = await confirmMutation.mutateAsync(id);

      showMessage(`Venda ${confirmed.saleNumber} confirmada`, 'success');

      setConfirmOpen(false);

      navigate(`/sales/${confirmed.id}`);

    } catch (error) {

      showError(error);

      setConfirmOpen(false);

    } finally {

      setBusy(false);

    }

  };



  const itemColumns: DataTableColumn<SaleItem>[] = [

    {

      id: 'product',

      label: 'Produto',

      render: (row) => (

        <Stack>

          <Typography variant="body2">{row.productName}</Typography>

          <Typography variant="caption" color="text.secondary">

            {row.productSku}

          </Typography>

        </Stack>

      ),

    },

    {

      id: 'qty',

      label: 'Qtd',

      render: (row) => (

        <TextField

          size="small"

          type="number"

          defaultValue={row.quantity}

          inputProps={{ min: 0.001, step: 'any', 'aria-label': `Quantidade ${row.productSku}` }}

          sx={{ width: 100 }}

          onBlur={(event) => {

            if (String(event.target.value) !== String(row.quantity)) {

              void onUpdateQty(row, event.target.value);

            }

          }}

        />

      ),

    },

    {

      id: 'unit',

      label: 'Preço unit.',

      align: 'right',

      render: (row) => formatMoney(row.unitPrice),

    },

    {

      id: 'disc',

      label: 'Desc.',

      align: 'right',

      render: (row) => formatMoney(row.discountAmount),

    },

    {

      id: 'total',

      label: 'Total linha',

      align: 'right',

      render: (row) => formatMoney(row.lineTotal),

    },

    {

      id: 'actions',

      label: '',

      align: 'right',

      render: (row) => (

        <IconButton

          aria-label={`Remover ${row.productSku}`}

          onClick={() => void onRemoveItem(row.id)}

          disabled={busy}

          size="small"

        >

          <DeleteOutlineIcon fontSize="small" />

        </IconButton>

      ),

    },

  ];



  const stockLabel = availabilityQuery.data

    ? `Disponível (API): ${formatQuantity(availabilityQuery.data.availableQuantity)}`

    : selectedProduct

      ? 'Consultando estoque na API...'

      : null;



  return (

    <Stack spacing={2}>

      <Stack

        direction={{ xs: 'column', md: 'row' }}

        justifyContent="space-between"

        alignItems={{ md: 'flex-start' }}

        gap={2}

      >

        <Box>

          <Typography variant="h4">Venda {sale.saleNumber}</Typography>

          <Stack direction="row" gap={1} mt={1} alignItems="center" flexWrap="wrap">

            <Chip size="small" label={saleStatusLabel(sale.status)} color={saleStatusColor(sale.status)} />

            {sale.storeCode ? <Chip size="small" label={`Loja ${sale.storeCode}`} /> : null}

            {sale.warehouseCode ? <Chip size="small" label={`Dep. ${sale.warehouseCode}`} /> : null}

            <Typography color="text.secondary" variant="body2">

              Após cada alteração, os valores oficiais da API substituem a prévia visual.

            </Typography>

          </Stack>

        </Box>

        <Stack direction="row" gap={1} flexWrap="wrap">

          <Button component={RouterLink} to="/sales" variant="outlined">

            Voltar

          </Button>

          <Button component={RouterLink} to={`/sales/${sale.id}`} variant="outlined">

            Consultar

          </Button>

          <CanAccess permission={PERMISSIONS.SALE_CONFIRM}>

            <Button variant="contained" onClick={() => setConfirmOpen(true)} disabled={busy}>

              Confirmar venda

            </Button>

          </CanAccess>

        </Stack>

      </Stack>



      {(busy ||

        setCustomerMutation.isPending ||

        addItemMutation.isPending ||

        updateItemMutation.isPending ||

        removeItemMutation.isPending ||

        discountMutation.isPending ||

        freightMutation.isPending ||

        selectSellerMutation.isPending) && <InlineLoader label="Sincronizando com a API..." />}



      <Grid container spacing={2}>

        <Grid size={{ xs: 12, md: 8 }}>

          <Stack spacing={2}>

            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Contexto da venda

              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>

                <FormControl sx={{ minWidth: 220 }} disabled>

                  <InputLabel id="sale-store">Loja</InputLabel>

                  <Select labelId="sale-store" label="Loja" value={sale.storeId ?? ''}>

                    <MenuItem value={sale.storeId ?? ''}>{sale.storeCode ?? sale.storeId}</MenuItem>

                  </Select>

                </FormControl>

                <FormControl sx={{ minWidth: 220 }} disabled>

                  <InputLabel id="sale-warehouse">Depósito</InputLabel>

                  <Select labelId="sale-warehouse" label="Depósito" value={sale.warehouseId ?? ''}>

                    <MenuItem value={sale.warehouseId ?? ''}>

                      {sale.warehouseCode ?? sale.warehouseId}

                    </MenuItem>

                  </Select>

                </FormControl>

                <FormControl sx={{ minWidth: 240 }}>

                  <InputLabel id="sale-seller">Vendedor</InputLabel>

                  <Select

                    labelId="sale-seller"

                    label="Vendedor"

                    value={sale.sellerProfileId ?? ''}

                    onChange={(event) => void onSelectSeller(event.target.value)}

                    disabled={busy}

                  >

                    {(sellersQuery.data ?? []).map((seller) => (

                      <MenuItem key={seller.id} value={seller.id}>

                        {seller.sellerCode} — {seller.employeeName}

                      </MenuItem>

                    ))}

                  </Select>

                </FormControl>

              </Stack>

            </Paper>



            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Cliente

              </Typography>

              <Autocomplete

                options={customersQuery.data?.data ?? []}

                value={selectedCustomer}

                onChange={onSelectCustomer}

                onInputChange={(_, value) => setCustomerSearch(value)}

                getOptionLabel={(option) =>

                  option.document ? `${option.name} (${option.document})` : option.name

                }

                isOptionEqualToValue={(a, b) => a.id === b.id}

                loading={customersQuery.isFetching}

                renderInput={(params) => (

                  <TextField

                    {...params}

                    label="Pesquisar cliente ativo"

                    placeholder="Nome ou documento"

                    inputProps={{ ...params.inputProps, 'aria-label': 'Selecionar cliente' }}

                  />

                )}

              />

            </Paper>



            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Incluir produto (loja)

              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems={{ sm: 'flex-start' }}>

                <Autocomplete

                  sx={{ flex: 1, minWidth: 240 }}

                  options={productsQuery.data ?? []}

                  value={selectedProduct}

                  onChange={(_, value) => setSelectedProduct(value)}

                  onInputChange={(_, value) => setProductSearch(value)}

                  getOptionLabel={(option) => `${option.productSku} — ${option.productName}`}

                  isOptionEqualToValue={(a, b) => a.productId === b.productId}

                  loading={productsQuery.isFetching}

                  renderInput={(params) => (

                    <TextField

                      {...params}

                      label="Pesquisar produto da loja"

                      inputProps={{ ...params.inputProps, 'aria-label': 'Pesquisar produto' }}

                    />

                  )}

                />

                <TextField

                  label="Quantidade"

                  type="number"

                  value={quantity}

                  onChange={(event) => setQuantity(event.target.value)}

                  sx={{ width: 120 }}

                  inputProps={{ min: 0.001, step: 'any', 'aria-label': 'Quantidade do item' }}

                />

                <Button variant="contained" onClick={() => void onAddItem()} disabled={busy}>

                  Incluir

                </Button>

              </Stack>

              {selectedProduct ? (

                <Typography variant="caption" color="text.secondary" display="block" mt={1}>

                  Preço local (referência):{' '}

                  {selectedProduct.localDefaultPrice != null

                    ? formatMoney(selectedProduct.localDefaultPrice)

                    : '—'}{' '}

                  · {stockLabel ?? 'Selecione produto para consultar estoque'}

                </Typography>

              ) : null}

            </Paper>



            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Itens

              </Typography>

              <DataTable

                columns={itemColumns}

                rows={sale.items}

                rowKey={(row) => row.id}

                emptyMessage="Nenhum item. Pesquise e inclua produtos."

              />

            </Paper>

          </Stack>

        </Grid>



        <Grid size={{ xs: 12, md: 4 }}>

          <Stack spacing={2}>

            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Desconto e frete

              </Typography>

              <Stack spacing={1.5}>

                <TextField

                  label="Desconto solicitado"

                  type="number"

                  value={discountInput}

                  onChange={(event) => setDiscountInput(event.target.value)}

                  inputProps={{ min: 0, step: '0.01', 'aria-label': 'Desconto da venda' }}

                />

                <Button variant="outlined" onClick={() => void onApplyDiscount()} disabled={busy}>

                  Aplicar desconto

                </Button>

                <Divider />

                <TextField

                  label="Frete"

                  type="number"

                  value={freightInput}

                  onChange={(event) => setFreightInput(event.target.value)}

                  inputProps={{ min: 0, step: '0.01', 'aria-label': 'Frete' }}

                />

                <TextField

                  label="Acréscimo"

                  type="number"

                  value={surchargeInput}

                  onChange={(event) => setSurchargeInput(event.target.value)}

                  inputProps={{ min: 0, step: '0.01', 'aria-label': 'Acréscimo' }}

                />

                <Button variant="outlined" onClick={() => void onApplyFreight()} disabled={busy}>

                  Aplicar frete/acréscimo

                </Button>

              </Stack>

            </Paper>



            <Paper sx={{ p: 2 }}>

              <Typography variant="h6" gutterBottom>

                Resumo oficial

              </Typography>

              <SaleTotalsSummary sale={sale} />

            </Paper>

          </Stack>

        </Grid>

      </Grid>



      <ConfirmDialog

        open={confirmOpen}

        title="Confirmar venda"

        description="A confirmação valida estoque e baixa saldos na API. Esta operação é idempotente no servidor."

        confirmLabel="Confirmar"

        loading={confirmMutation.isPending || busy}

        onConfirm={() => void onConfirm()}

        onCancel={() => setConfirmOpen(false)}

      />

    </Stack>

  );

}


