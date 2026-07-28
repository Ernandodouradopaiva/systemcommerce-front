import EditIcon from '@mui/icons-material/Edit';

import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import {

  Alert,

  Box,

  Button,

  Chip,

  Divider,

  Grid,

  Paper,

  Stack,

  Tab,

  Tabs,

  Typography,

} from '@mui/material';

import { useQuery } from '@tanstack/react-query';

import { useState } from 'react';

import { Link as RouterLink, useParams } from 'react-router-dom';

import { CanAccess } from '@/auth/CanAccess';

import { ConfirmDialog } from '@/components/ConfirmDialog';

import { DataTable, type DataTableColumn } from '@/components/DataTable';

import { DetailField } from '@/components/DetailField';

import { useGlobalError } from '@/components/GlobalErrorProvider';

import { PageLoader } from '@/components/PageLoader';

import { StatusChip } from '@/components/StatusChip';

import {

  useActivateProductMutation,

  useInactivateProductMutation,

  useProductQuery,

} from '@/products/useProducts';

import { storeProductsApi } from '@/storeProducts/storeProductsApi';

import type { StoreProduct } from '@/storeProducts/types';

import { PERMISSIONS } from '@/types/permissions';

import { ProductUnitsPanel } from '@/uom/ProductUnitsPanel';

import { ProductFiscalTab } from '@/fiscal/ProductFiscalTab';

import { formatMoney, formatQuantity } from '@/utils/format';



export function ProductDetailPage() {

  const { id } = useParams();

  const { showError, showMessage } = useGlobalError();

  const query = useProductQuery(id);

  const activateMutation = useActivateProductMutation();

  const inactivateMutation = useInactivateProductMutation();

  const [confirmAction, setConfirmAction] = useState<'activate' | 'inactivate' | null>(null);

  const [tab, setTab] = useState(0);



  const storesQuery = useQuery({

    queryKey: ['store-products', 'by-product', id],

    enabled: Boolean(id) && tab === 1,

    queryFn: async () => {

      const response = await storeProductsApi.listStoresByProduct(id!);

      return response.data.data;

    },

  });



  if (query.isLoading) {

    return <PageLoader label="Carregando produto..." />;

  }



  if (query.isError || !query.data) {

    return <Alert severity="error">Produto não encontrado ou indisponível.</Alert>;

  }



  const product = query.data;

  const isActive = product.status === 'ACTIVE';



  const runStatusChange = async () => {

    if (!confirmAction || !id) {

      return;

    }

    try {

      if (confirmAction === 'activate') {

        await activateMutation.mutateAsync(id);

        showMessage('Produto ativado com sucesso', 'success');

      } else {

        await inactivateMutation.mutateAsync(id);

        showMessage('Produto inativado com sucesso', 'success');

      }

    } catch (error) {

      showError(error);

    } finally {

      setConfirmAction(null);

    }

  };



  const storeColumns: DataTableColumn<StoreProduct>[] = [

    { id: 'store', label: 'Loja', render: (row) => `${row.storeCode} — ${row.storeName}` },

    {

      id: 'status',

      label: 'Status',

      render: (row) => <Chip size="small" label={row.status} color={row.active ? 'success' : 'default'} />,

    },

    {

      id: 'sale',

      label: 'Venda ERP',

      render: (row) => (row.allowsErpSale ? 'Sim' : 'Não'),

    },

    {

      id: 'pos',

      label: 'PDV',

      render: (row) => (row.allowsPosSale ? 'Sim' : 'Não'),

    },

    {

      id: 'price',

      label: 'Preço local',

      align: 'right',

      render: (row) => (row.localDefaultPrice != null ? formatMoney(row.localDefaultPrice) : '—'),

    },

    {

      id: 'min',

      label: 'Mín. local',

      align: 'right',

      render: (row) => (row.localMinStock != null ? formatQuantity(row.localMinStock) : '—'),

    },

  ];



  return (

    <Stack spacing={2}>

      <Paper sx={{ p: 3 }}>

        <Stack

          direction={{ xs: 'column', md: 'row' }}

          justifyContent="space-between"

          alignItems={{ md: 'flex-start' }}

          gap={2}

          mb={2}

        >

          <Stack spacing={1}>

            <Typography variant="h4">{product.name}</Typography>

            <Stack direction="row" gap={1} flexWrap="wrap">

              <Chip label={`SKU ${product.sku}`} />

              <StatusChip status={product.status} />

              {product.stockBelowMinimum ? (

                <Chip color="warning" icon={<WarningAmberIcon />} label="Estoque abaixo do mínimo" />

              ) : null}

            </Stack>

          </Stack>



          <Stack direction="row" gap={1} flexWrap="wrap">

            <Button component={RouterLink} to="/products" variant="outlined">

              Voltar

            </Button>

            <CanAccess permission={PERMISSIONS.PRODUCT_UPDATE}>

              <Button

                component={RouterLink}

                to={`/products/${product.id}/edit`}

                variant="contained"

                startIcon={<EditIcon />}

              >

                Editar

              </Button>

            </CanAccess>

            {isActive ? (

              <CanAccess anyOf={[PERMISSIONS.PRODUCT_UPDATE, PERMISSIONS.PRODUCT_DELETE]}>

                <Button color="warning" variant="outlined" onClick={() => setConfirmAction('inactivate')}>

                  Inativar

                </Button>

              </CanAccess>

            ) : (

              <CanAccess permission={PERMISSIONS.PRODUCT_UPDATE}>

                <Button color="success" variant="outlined" onClick={() => setConfirmAction('activate')}>

                  Ativar

                </Button>

              </CanAccess>

            )}

          </Stack>

        </Stack>



        <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }}>
          <Tab label="Detalhes" />
          <Tab label="Lojas" />
          <Tab label="Unidades" />
          <Tab label="Fiscal" />
        </Tabs>



        {tab === 0 ? (

          <>

            <Divider sx={{ mb: 3 }} />



            {product.imageUrl ? (

              <Box

                component="img"

                src={product.imageUrl}

                alt={product.name}

                sx={{

                  maxWidth: 240,

                  maxHeight: 180,

                  objectFit: 'contain',

                  mb: 3,

                  borderRadius: 1,

                }}

              />

            ) : null}



            <Grid container spacing={2}>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Código interno" value={product.internalCode} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="SKU" value={product.sku} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Código de barras" value={product.barcode} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Categoria" value={product.categoryName} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Unidade" value={product.unitOfMeasure} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Preço de custo" value={formatMoney(product.costPrice)} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Preço de venda" value={formatMoney(product.salePrice)} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Estoque atual" value={formatQuantity(product.currentStock)} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Estoque mínimo" value={formatQuantity(product.minStock)} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Permite estoque negativo" value={product.allowNegativeStock} />

              </Grid>

              <Grid size={{ xs: 12 }}>

                <DetailField label="Descrição" value={product.description} />

              </Grid>

              <Grid size={{ xs: 12 }}>

                <DetailField label="URL da imagem" value={product.imageUrl} />

              </Grid>

            </Grid>

          </>

        ) : tab === 1 ? (

          <Stack spacing={2}>

            <Typography color="text.secondary">

              Configuração comercial produto × loja (habilitação, preço local e canais) — dados oficiais da API.

            </Typography>

            {storesQuery.isLoading ? (

              <Typography>Carregando lojas...</Typography>

            ) : storesQuery.isError ? (

              <Alert severity="error">Não foi possível carregar configurações por loja.</Alert>

            ) : (

              <DataTable

                ariaLabel="Configuração do produto por loja"

                columns={storeColumns}

                rows={storesQuery.data ?? []}

                rowKey={(row) => row.id}

                emptyMessage="Produto sem configuração em lojas."

              />

            )}

          </Stack>

        ) : tab === 2 ? (

          <ProductUnitsPanel productId={product.id} />

        ) : (

          <ProductFiscalTab productId={product.id} />

        )}

      </Paper>



      <ConfirmDialog

        open={confirmAction !== null}

        title={confirmAction === 'activate' ? 'Ativar produto' : 'Inativar produto'}

        description={

          confirmAction === 'activate'

            ? 'Confirma a ativação deste produto? A decisão é processada pela API.'

            : 'Confirma a inativação deste produto? A API decide os efeitos (ex.: uso em vendas).'

        }

        confirmLabel={confirmAction === 'activate' ? 'Ativar' : 'Inativar'}

        loading={activateMutation.isPending || inactivateMutation.isPending}

        onCancel={() => setConfirmAction(null)}

        onConfirm={() => void runStatusChange()}

      />

    </Stack>

  );

}


