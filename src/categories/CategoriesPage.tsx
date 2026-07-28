import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Button,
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
import { categoryHierarchyLabel } from '@/categories/categoryMappers';
import type { Category, CategoryStatus } from '@/categories/types';
import { useCategoriesQuery } from '@/categories/useCategories';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { StatusChip } from '@/components/StatusChip';
import { PERMISSIONS } from '@/types/permissions';

export function CategoriesPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [name, setName] = useState('');
  const [status, setStatus] = useState<CategoryStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({
    name: '',
    status: '' as CategoryStatus | '',
    search: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      name: applied.name,
      status: applied.status,
      search: applied.search,
    }),
    [page, rowsPerPage, applied],
  );

  const query = useCategoriesQuery(params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const columns: DataTableColumn<Category>[] = [
    {
      id: 'hierarchy',
      label: 'Hierarquia',
      render: (row) => categoryHierarchyLabel(row),
    },
    {
      id: 'parent',
      label: 'Categoria pai',
      render: (row) => row.parentName ?? '—',
    },
    {
      id: 'description',
      label: 'Descrição',
      render: (row) => row.description ?? '—',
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
          <Typography variant="h4">Categorias</Typography>
          <Typography color="text.secondary">
            Organização hierárquica do catálogo. Ativação e regras de vínculo ficam na API.
          </Typography>
        </Box>
        <CanAccess permission={PERMISSIONS.CATEGORY_MANAGE}>
          <Button
            component={RouterLink}
            to="/categories/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Nova categoria
          </Button>
        </CanAccess>
      </Stack>

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({ name, status, search });
        }}
        onClear={() => {
          setName('');
          setStatus('');
          setSearch('');
          setPage(0);
          setApplied({ name: '', status: '', search: '' });
        }}
      >
        <TextField
          label="Pesquisar"
          placeholder="Nome ou descrição"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ minWidth: 220, flex: 1 }}
          inputProps={{ 'aria-label': 'Pesquisar categorias' }}
        />
        <TextField
          label="Nome"
          value={name}
          onChange={(event) => setName(event.target.value)}
          sx={{ minWidth: 180 }}
        />
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="category-status-filter">Situação</InputLabel>
          <Select
            labelId="category-status-filter"
            label="Situação"
            value={status}
            onChange={(event) => setStatus(event.target.value as CategoryStatus | '')}
          >
            <MenuItem value="">Todas</MenuItem>
            <MenuItem value="ACTIVE">Ativo</MenuItem>
            <MenuItem value="INACTIVE">Inativo</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? (
        <InlineLoader label="Carregando categorias..." />
      ) : (
        <DataTable
          ariaLabel="Lista de categorias"
          columns={columns}
          rows={query.data?.data ?? []}
          rowKey={(row) => row.id}
          onRowClick={(row) => navigate(`/categories/${row.id}`)}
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
