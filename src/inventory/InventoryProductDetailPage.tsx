import EditIcon from '@mui/icons-material/Edit';

import HistoryIcon from '@mui/icons-material/History';

import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import {

  Alert,

  Button,

  Chip,

  Divider,

  Grid,

  Paper,

  Stack,

  Typography,

} from '@mui/material';

import { Link as RouterLink, useParams } from 'react-router-dom';

import { CanAccess } from '@/auth/CanAccess';

import { DetailField } from '@/components/DetailField';

import { PageLoader } from '@/components/PageLoader';

import { formatDateTime } from '@/inventory/inventoryLabels';

import {

  useInventoryBalanceQuery,

  useInventoryConsolidatedQuery,

} from '@/inventory/useInventory';

import { useProductQuery } from '@/products/useProducts';

import { useCurrentStore } from '@/storeContext/StoreContext';

import { PERMISSIONS } from '@/types/permissions';

import { formatMoney, formatQuantity } from '@/utils/format';



export function InventoryProductDetailPage() {

  const { productId } = useParams();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const consolidatedQuery = useInventoryConsolidatedQuery(currentStoreId, productId, isConsolidated);
  const balanceQuery = useInventoryBalanceQuery(currentStoreId, productId, undefined);

  const productQuery = useProductQuery(productId);



  const loading = isConsolidated

    ? consolidatedQuery.isLoading || productQuery.isLoading

    : balanceQuery.isLoading || productQuery.isLoading;



  if (loading) {

    return <PageLoader label="Carregando detalhes do estoque..." />;

  }



  if (isConsolidated) {

    if (consolidatedQuery.isError || !consolidatedQuery.data) {

      return (

        <Alert severity="error">

          Saldo consolidado não encontrado. Pode ainda não haver saldo registrado na API.

        </Alert>

      );

    }

    const consolidated = consolidatedQuery.data;

    const product = productQuery.data;



    return (

      <Stack spacing={2}>

        <Paper sx={{ p: 3 }}>

          <Stack

            direction={{ xs: 'column', md: 'row' }}

            justifyContent="space-between"

            alignItems={{ md: 'flex-start' }}

            gap={2}

            mb={3}

          >

            <Stack spacing={1}>

              <Typography variant="h4">{consolidated.productName}</Typography>

              <Stack direction="row" gap={1} flexWrap="wrap">

                <Chip label={`SKU ${consolidated.productSku}`} />

                <Chip color="secondary" label="Visão consolidada (API)" />

              </Stack>

            </Stack>

            <Stack direction="row" gap={1} flexWrap="wrap">

              <Button component={RouterLink} to="/inventory" variant="outlined">

                Voltar

              </Button>

              <CanAccess permission={PERMISSIONS.PRODUCT_READ}>

                <Button

                  component={RouterLink}

                  to={`/products/${consolidated.productId}`}

                  variant="outlined"

                  startIcon={<EditIcon />}

                >

                  Cadastro do produto

                </Button>

              </CanAccess>

            </Stack>

          </Stack>

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2}>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>

              <DetailField label="Disponível (API)" value={formatQuantity(consolidated.availableQuantity)} />

            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>

              <DetailField label="Físico (API)" value={formatQuantity(consolidated.physicalQuantity)} />

            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>

              <DetailField label="Reservado" value={formatQuantity(consolidated.reservedQuantity)} />

            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>

              <DetailField label="Bloqueado" value={formatQuantity(consolidated.blockedQuantity)} />

            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>

              <DetailField label="Em trânsito" value={formatQuantity(consolidated.inTransitQuantity)} />

            </Grid>

            {product ? (

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Preço de venda" value={formatMoney(product.salePrice)} />

              </Grid>

            ) : null}

          </Grid>

        </Paper>

      </Stack>

    );

  }



  if (balanceQuery.isError || !balanceQuery.data) {

    return (

      <Alert severity="error">

        Estoque do produto não encontrado. Pode ainda não haver saldo registrado na API.

      </Alert>

    );

  }



  const balance = balanceQuery.data;

  const product = productQuery.data;



  return (

    <Stack spacing={2}>

      <Paper sx={{ p: 3 }}>

        <Stack

          direction={{ xs: 'column', md: 'row' }}

          justifyContent="space-between"

          alignItems={{ md: 'flex-start' }}

          gap={2}

          mb={3}

        >

          <Stack spacing={1}>

            <Typography variant="h4">{balance.productName}</Typography>

            <Stack direction="row" gap={1} flexWrap="wrap">

              <Chip label={`SKU ${balance.productSku}`} />

              {balance.storeCode ? <Chip label={`Loja ${balance.storeCode}`} /> : null}

              {balance.warehouseCode ? <Chip label={`Dep. ${balance.warehouseCode}`} /> : null}

              {balance.stockBelowMinimum ? (

                <Chip color="warning" icon={<WarningAmberIcon />} label="Abaixo do mínimo" />

              ) : null}

              {balance.allowNegativeStock ? (

                <Chip label="Permite estoque negativo (regra da API)" />

              ) : null}

            </Stack>

          </Stack>



          <Stack direction="row" gap={1} flexWrap="wrap">

            <Button component={RouterLink} to="/inventory" variant="outlined">

              Voltar

            </Button>

            <Button

              component={RouterLink}

              to={`/inventory/movements?productId=${balance.productId}`}

              variant="outlined"

              startIcon={<HistoryIcon />}

            >

              Movimentações

            </Button>

            <CanAccess permission={PERMISSIONS.PRODUCT_READ}>

              <Button

                component={RouterLink}

                to={`/products/${balance.productId}`}

                variant="outlined"

                startIcon={<EditIcon />}

              >

                Cadastro do produto

              </Button>

            </CanAccess>

            <CanAccess permission={PERMISSIONS.INVENTORY_MOVE}>

              <Button

                component={RouterLink}

                to={`/inventory/entries?productId=${balance.productId}`}

                variant="contained"

              >

                Entrada

              </Button>

            </CanAccess>

            <CanAccess permission={PERMISSIONS.INVENTORY_ADJUST}>

              <Button

                component={RouterLink}

                to={`/inventory/adjustments?productId=${balance.productId}`}

                variant="contained"

                color="secondary"

              >

                Ajuste

              </Button>

            </CanAccess>

          </Stack>

        </Stack>



        <Divider sx={{ mb: 3 }} />



        <Grid container spacing={2}>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Disponível (API)" value={formatQuantity(balance.availableQuantity)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Físico (API)" value={formatQuantity(balance.physicalQuantity)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Reservado" value={formatQuantity(balance.reservedQuantity)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Bloqueado" value={formatQuantity(balance.blockedQuantity)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Em trânsito" value={formatQuantity(balance.inTransitQuantity)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Estoque mínimo" value={formatQuantity(balance.minStock)} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Unidade" value={balance.unitOfMeasure} />

          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>

            <DetailField label="Atualizado em" value={formatDateTime(balance.updatedAt)} />

          </Grid>

          {product ? (

            <>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Preço de venda" value={formatMoney(product.salePrice)} />

              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>

                <DetailField label="Categoria" value={product.categoryName} />

              </Grid>

            </>

          ) : null}

        </Grid>

      </Paper>

    </Stack>

  );

}


