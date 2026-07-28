import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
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
import type { EmployeeStatus } from '@/employees/types';
import { employeeStatusColor, employeeStatusLabel } from '@/employees/types';
import { useEmployeesQuery } from '@/employees/useEmployees';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function EmployeesPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const { currentStoreId, currentStore, isConsolidated } = useCurrentStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [status, setStatus] = useState<EmployeeStatus | ''>('');
  const [applied, setApplied] = useState({
    search: '',
    jobTitle: '',
    status: '' as EmployeeStatus | '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      search: applied.search,
      jobTitle: applied.jobTitle,
      status: applied.status,
      storeId: isConsolidated ? undefined : currentStoreId ?? undefined,
    }),
    [page, rowsPerPage, applied, currentStoreId, isConsolidated],
  );

  const query = useEmployeesQuery(currentStoreId, params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const applyFilters = () => {
    setPage(0);
    setApplied({ search, jobTitle, status });
  };

  const clearFilters = () => {
    setSearch('');
    setJobTitle('');
    setStatus('');
    setPage(0);
    setApplied({ search: '', jobTitle: '', status: '' });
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
          <Typography variant="h4">Profissionais</Typography>
          <Typography color="text.secondary">
            Cadastro de colaboradores e lotação por loja. Dados oficiais vêm da API.
          </Typography>
        </Box>
        <CanAccess permission={PERMISSIONS.EMPLOYEE_CREATE}>
          <Button
            component={RouterLink}
            to="/employees/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Novo profissional
          </Button>
        </CanAccess>
      </Stack>

      {!isConsolidated && currentStore ? (
        <Alert severity="info" variant="outlined">
          Filtrando pela loja ativa: {currentStore.storeCode} — {currentStore.storeName}
        </Alert>
      ) : null}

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
            placeholder="Nome, matrícula ou CPF"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ minWidth: 220, flex: 1 }}
            inputProps={{ 'aria-label': 'Pesquisar profissionais' }}
          />
          <TextField
            label="Cargo"
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            sx={{ minWidth: 160 }}
          />
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel id="employee-status-filter">Situação</InputLabel>
            <Select
              labelId="employee-status-filter"
              label="Situação"
              value={status}
              onChange={(event) => setStatus(event.target.value as EmployeeStatus | '')}
            >
              <MenuItem value="">Todas</MenuItem>
              <MenuItem value="ACTIVE">Ativo</MenuItem>
              <MenuItem value="INACTIVE">Inativo</MenuItem>
              <MenuItem value="ON_LEAVE">Afastado</MenuItem>
              <MenuItem value="TERMINATED">Desligado</MenuItem>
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
          <PageLoader label="Carregando profissionais..." />
        ) : (
          <>
            <Table size="small" aria-label="Lista de profissionais">
              <TableHead>
                <TableRow>
                  <TableCell>Matrícula</TableCell>
                  <TableCell>Nome</TableCell>
                  <TableCell>Cargo</TableCell>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell>Vendedor</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((employee) => (
                  <TableRow
                    key={employee.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/employees/${employee.id}`)}
                  >
                    <TableCell>{employee.registrationNumber}</TableCell>
                    <TableCell>{employee.name}</TableCell>
                    <TableCell>{employee.jobTitle ?? '—'}</TableCell>
                    <TableCell>{employee.userLogin ?? '—'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={employeeStatusLabel(employee.status)}
                        color={employeeStatusColor(employee.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={employee.canSell ? 'Sim' : 'Não'}
                        color={employee.canSell ? 'primary' : 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum profissional encontrado.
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
              rowsPerPageOptions={[10, 20, 50]}
              labelRowsPerPage="Por página"
            />
          </>
        )}
      </Paper>
    </Stack>
  );
}
