import AddIcon from '@mui/icons-material/Add';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { useBrandsQuery } from '@/brands/useBrands';
import { useCategoriesQuery } from '@/categories/useCategories';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import { useManufacturersQuery } from '@/manufacturers/useManufacturers';
import { useProductLinesQuery } from '@/productLines/useProductLines';
import type { Product, ProductStatus } from '@/products/types';
import { useProductsQuery } from '@/products/useProducts';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

export function ProductsPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [manufacturerId, setManufacturerId] = useState('');
  const [productLineId, setProductLineId] = useState('');
  const [status, setStatus] = useState<ProductStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({
    name: '',
    sku: '',
    barcode: '',
    categoryId: '',
    brandId: '',
    manufacturerId: '',
    productLineId: '',
    status: '' as ProductStatus | '',
    search: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      name: applied.name,
      sku: applied.sku,
      barcode: applied.barcode,
      categoryId: applied.categoryId,
      brandId: applied.brandId,
      manufacturerId: applied.manufacturerId,
      productLineId: applied.productLineId,
      status: applied.status,
      search: applied.search,
    }),
    [page, rowsPerPage, applied],
  );

  const query = useProductsQuery(params);
  const categoriesQuery = useCategoriesQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const brandsQuery = useBrandsQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const manufacturersQuery = useManufacturersQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const productLinesQuery = useProductLinesQuery({ page: 0, size: 200, status: 'ACTIVE' });

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const columns: DataTableColumn<Product>[] = [
    { id: 'sku', label: 'SKU', render: (row) => row.sku },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'category', label: 'Categoria', render: (row) => row.categoryName ?? '—' },
    { id: 'brand', label: 'Marca', render: (row) => row.brandName ?? '—' },
    {
      id: 'salePrice',
      label: 'Preço venda',
      align: 'right',
      render: (row) => formatMoney(row.salePrice),
    },
    {
      id: 'stock',
      label: 'Estoque',
      align: 'right',
      render: (row) => (
        <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
          <Typography component="span" variant="body2" fontWeight={row.stockBelowMinimum ? 700 : 400}>
            {formatQuantity(row.currentStock)}
          </Typography>
          {row.stockBelowMinimum ? (
            <Chip
              size="small"
              color="warning"
              icon={<WarningAmberIcon />}
              label="Abaixo do mínimo"
            />
          ) : null}
        </Stack>
      ),
    },
    {
      id: 'minStock',
      label: 'Mínimo',
      align: 'right',
      render: (row) => formatQuantity(row.minStock),
    },
    {
      id: 'status',
      label: 'Situação',
      render: (row) => <StatusChip status={row.status} />,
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
          <Typography variant="h4">Produtos</Typography>
          <Typography color="text.secondary">
            Catálogo com estoque informado pela API. Unicidade e regras de negócio não são
            decididas no front.
          </Typography>
        </Box>
        <CanAccess permission={PERMISSIONS.PRODUCT_CREATE}>
          <Button
            component={RouterLink}
            to="/products/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Novo produto
          </Button>
        </CanAccess>
      </Stack>

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({
            name,
            sku,
            barcode,
            categoryId,
            brandId,
            manufacturerId,
            productLineId,
            status,
            search,
          });
        }}
        onClear={() => {
          setName('');
          setSku('');
          setBarcode('');
          setCategoryId('');
          setBrandId('');
          setManufacturerId('');
          setProductLineId('');
          setStatus('');
          setSearch('');
          setPage(0);
          setApplied({
            name: '',
            sku: '',
            barcode: '',
            categoryId: '',
            brandId: '',
            manufacturerId: '',
            productLineId: '',
            status: '',
            search: '',
          });
        }}
      >
        <TextField
          label="Pesquisar"
          placeholder="Nome, SKU, código interno ou barras"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ minWidth: 240, flex: 1 }}
          inputProps={{ 'aria-label': 'Pesquisar produtos' }}
        />
        <TextField
          label="Nome"
          value={name}
          onChange={(event) => setName(event.target.value)}
          sx={{ minWidth: 160 }}
        />
        <TextField
          label="SKU"
          value={sku}
          onChange={(event) => setSku(event.target.value)}
          sx={{ minWidth: 120 }}
          inputProps={{ 'aria-label': 'Filtrar por SKU' }}
        />
        <TextField
          label="Código de barras"
          value={barcode}
          onChange={(event) => setBarcode(event.target.value)}
          sx={{ minWidth: 150 }}
        />
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="product-category-filter">Categoria</InputLabel>
          <Select
            labelId="product-category-filter"
            label="Categoria"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {(categoriesQuery.data?.data ?? []).map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="product-brand-filter">Marca</InputLabel>
          <Select
            labelId="product-brand-filter"
            label="Marca"
            value={brandId}
            onChange={(event) => setBrandId(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {(brandsQuery.data?.data ?? []).map((brand) => (
              <MenuItem key={brand.id} value={brand.id}>
                {brand.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="product-manufacturer-filter">Fabricante</InputLabel>
          <Select
            labelId="product-manufacturer-filter"
            label="Fabricante"
            value={manufacturerId}
            onChange={(event) => setManufacturerId(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {(manufacturersQuery.data?.data ?? []).map((manufacturer) => (
              <MenuItem key={manufacturer.id} value={manufacturer.id}>
                {manufacturer.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="product-line-filter">Linha</InputLabel>
          <Select
            labelId="product-line-filter"
            label="Linha"
            value={productLineId}
            onChange={(event) => setProductLineId(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {(productLinesQuery.data?.data ?? []).map((line) => (
              <MenuItem key={line.id} value={line.id}>
                {line.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="product-status-filter">Situação</InputLabel>
          <Select
            labelId="product-status-filter"
            label="Situação"
            value={status}
            onChange={(event) => setStatus(event.target.value as ProductStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando produtos..." />
      ) : (
        <DataTable
          ariaLabel="Lista de produtos"
          columns={columns}
          rows={query.data?.data ?? []}
          rowKey={(row) => row.id}
          highlightRow={(row) => row.stockBelowMinimum}
          onRowClick={(row) => navigate(`/products/${row.id}`)}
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
