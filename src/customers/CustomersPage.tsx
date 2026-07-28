import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { statusLabel } from '@/customers/customerMappers';
import type { CustomerStatus } from '@/customers/types';
import { useCustomersQuery } from '@/customers/useCustomers';
import { formatDocument } from '@/utils/masks';
import { PERMISSIONS } from '@/types/permissions';

export function CustomersPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [status, setStatus] = useState<CustomerStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({
    name: '',
    document: '',
    status: '' as CustomerStatus | '',
    search: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      name: applied.name,
      document: applied.document,
      status: applied.status,
      search: applied.search,
    }),
    [page, rowsPerPage, applied],
  );

  const query = useCustomersQuery(params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const applyFilters = () => {
    setPage(0);
    setApplied({ name, document, status, search });
  };

  const clearFilters = () => {
    setName('');
    setDocument('');
    setStatus('');
    setSearch('');
    setPage(0);
    setApplied({ name: '', document: '', status: '', search: '' });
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
          <Typography variant="h4">Clientes</Typography>
          <Typography color="text.secondary">
            Cadastro de pessoas físicas e jurídicas. Validações oficiais são aplicadas pela API.
          </Typography>
        </Box>
        <CanAccess permission={PERMISSIONS.CUSTOMER_CREATE}>
          <Button
            component={RouterLink}
            to="/customers/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Novo cliente
          </Button>
        </CanAccess>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ md: 'flex-start' }}
          useFlexGap
          flexWrap="wrap"
        >
          <TextField
            label="Pesquisar"
            placeholder="Nome, documento ou e-mail"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ minWidth: 220, flex: 1 }}
            inputProps={{ 'aria-label': 'Pesquisar clientes' }}
          />
          <TextField
            label="Nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Documento"
            value={document}
            onChange={(event) => setDocument(event.target.value)}
            sx={{ minWidth: 160 }}
          />
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel id="status-filter-label">Situação</InputLabel>
            <Select
              labelId="status-filter-label"
              label="Situação"
              value={status}
              onChange={(event) => setStatus(event.target.value as CustomerStatus | '')}
            >
              <MenuItem value="">Todas</MenuItem>
              <MenuItem value="ACTIVE">Ativo</MenuItem>
              <MenuItem value="INACTIVE">Inativo</MenuItem>
              <MenuItem value="BLOCKED">Bloqueado</MenuItem>
            </Select>
          </FormControl>
          <Button variant="contained" startIcon={<SearchIcon />} onClick={applyFilters}>
            Filtrar
          </Button>
          <Button variant="text" onClick={clearFilters}>
            Limpar
          </Button>
        </Stack>
      </Paper>

      <Paper>
        {query.isLoading ? (
          <PageLoader label="Carregando clientes..." />
        ) : (
          <>
            <Table size="small" aria-label="Lista de clientes">
              <TableHead>
                <TableRow>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Nome / Razão social</TableCell>
                  <TableCell>Documento</TableCell>
                  <TableCell>E-mail</TableCell>
                  <TableCell>Cidade</TableCell>
                  <TableCell>Situação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((customer) => (
                  <TableRow
                    key={customer.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/customers/${customer.id}`)}
                  >
                    <TableCell>{customer.type}</TableCell>
                    <TableCell>{customer.name}</TableCell>
                    <TableCell>{formatDocument(customer.type, customer.document)}</TableCell>
                    <TableCell>{customer.email ?? '—'}</TableCell>
                    <TableCell>
                      {customer.city ?? '—'}
                      {customer.state ? `/${customer.state}` : ''}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={statusLabel(customer.status)}
                        color={
                          customer.status === 'ACTIVE'
                            ? 'success'
                            : customer.status === 'BLOCKED'
                              ? 'error'
                              : 'default'
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum cliente encontrado.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={query.data?.page.totalElements ?? 0}
              page={page}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 20, 50]}
              labelRowsPerPage="Por página"
            />
          </>
        )}
      </Paper>
    </Stack>
  );
}
