import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import { Box, Button, Chip, Stack, Typography } from '@mui/material';

import { useEffect, useState } from 'react';

import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { DataTable, type DataTableColumn } from '@/components/DataTable';

import { useGlobalError } from '@/components/GlobalErrorProvider';

import { InlineLoader } from '@/components/InlineLoader';

import { ServerPagination } from '@/components/ServerPagination';

import type { InventoryBalance } from '@/inventory/types';

import { useInventoryBelowMinimumQuery } from '@/inventory/useInventory';

import { useCurrentStore } from '@/storeContext/StoreContext';

import { StoreSelector } from '@/storeContext/StoreSelector';

import { formatQuantity } from '@/utils/format';



export function InventoryBelowMinimumPage() {

  const navigate = useNavigate();

  const { showError } = useGlobalError();

  const { currentStoreId, isConsolidated } = useCurrentStore();

  const storeId = isConsolidated ? null : currentStoreId;

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);



  const query = useInventoryBelowMinimumQuery(storeId, { page, size: rowsPerPage });



  useEffect(() => {

    if (query.isError) {

      showError(query.error);

    }

  }, [query.isError, query.error, showError]);



  const columns: DataTableColumn<InventoryBalance>[] = [

    { id: 'sku', label: 'SKU', render: (row) => row.productSku },

    { id: 'name', label: 'Produto', render: (row) => row.productName },

    { id: 'store', label: 'Loja', render: (row) => row.storeCode ?? '—' },

    { id: 'warehouse', label: 'Depósito', render: (row) => row.warehouseCode ?? '—' },

    {

      id: 'available',

      label: 'Disponível',

      align: 'right',

      render: (row) => formatQuantity(row.availableQuantity),

    },

    {

      id: 'min',

      label: 'Mínimo',

      align: 'right',

      render: (row) => formatQuantity(row.minStock),

    },

    {

      id: 'alert',

      label: 'Situação',

      render: () => (

        <Chip size="small" color="warning" icon={<WarningAmberIcon />} label="Abaixo do mínimo" />

      ),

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

          <Typography variant="h4">Produtos abaixo do mínimo</Typography>

          <Typography color="text.secondary">

            Lista devolvida pela API com base no estoque mínimo por loja/depósito.

          </Typography>

        </Box>

        <Stack direction="row" gap={1} alignItems="center">

          <StoreSelector />

          <Button component={RouterLink} to="/inventory" variant="outlined">

            Voltar ao estoque

          </Button>

        </Stack>

      </Stack>



      {query.isLoading ? (

        <InlineLoader label="Carregando..." />

      ) : (

        <DataTable

          ariaLabel="Produtos abaixo do mínimo"

          columns={columns}

          rows={query.data?.data ?? []}

          rowKey={(row) => row.inventoryId}

          highlightRow={() => true}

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


