import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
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
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { SupplierStatus } from '@/suppliers/types';
import {
  useActivateSupplierMutation,
  useInactivateSupplierMutation,
  useSuppliersQuery,
} from '@/suppliers/useSuppliers';
import { formatDocument } from '@/utils/masks';
import { PERMISSIONS } from '@/types/permissions';

function statusLabel(status: SupplierStatus) {
  return status === 'ACTIVE' ? 'Ativo' : 'Inativo';
}

export function SuppliersPage() {
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [status, setStatus] = useState<SupplierStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({
    code: '',
    name: '',
    document: '',
    status: '' as SupplierStatus | '',
    search: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      code: applied.code,
      name: applied.name,
      document: applied.document,
      status: applied.status,
      search: applied.search,
    }),
    [page, rowsPerPage, applied],
  );

  const query = useSuppliersQuery(params);
  const activateMutation = useActivateSupplierMutation();
  const inactivateMutation = useInactivateSupplierMutation();

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const applyFilters = () => {
    setPage(0);
    setApplied({ code, name, document, status, search });
  };

  const clearFilters = () => {
    setCode('');
    setName('');
    setDocument('');
    setStatus('');
    setSearch('');
    setPage(0);
    setApplied({ code: '', name: '', document: '', status: '', search: '' });
  };

  const toggleStatus = async (id: string, current: SupplierStatus, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      if (current === 'ACTIVE') {
        await inactivateMutation.mutateAsync(id);
        showMessage('Fornecedor inativado', 'success');
      } else {
        await activateMutation.mutateAsync(id);
        showMessage('Fornecedor ativado', 'success');
      }
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Fornecedores"
        description="Cadastro de fornecedores PF/PJ. Validações oficiais são aplicadas pela API."
        actions={
          <CanAccess permission={PERMISSIONS.SUPPLIER_CREATE}>
            <Button
              component={RouterLink}
              to="/suppliers/new"
              variant="contained"
              startIcon={<AddIcon />}
            >
              Novo fornecedor
            </Button>
          </CanAccess>
        }
      />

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
            placeholder="Código, nome ou documento"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 220, flex: 1 }}
          />
          <TextField
            label="Código"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            sx={{ minWidth: 120 }}
          />
          <TextField
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Documento"
            value={document}
            onChange={(e) => setDocument(e.target.value)}
            sx={{ minWidth: 160 }}
          />
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel id="supplier-status-filter">Situação</InputLabel>
            <Select
              labelId="supplier-status-filter"
              label="Situação"
              value={status}
              onChange={(e) => setStatus(e.target.value as SupplierStatus | '')}
            >
              <MenuItem value="">Todas</MenuItem>
              <MenuItem value="ACTIVE">Ativo</MenuItem>
              <MenuItem value="INACTIVE">Inativo</MenuItem>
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
          <PageLoader label="Carregando fornecedores..." />
        ) : (
          <>
            <Table size="small" aria-label="Lista de fornecedores">
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Razão social / Nome</TableCell>
                  <TableCell>Documento</TableCell>
                  <TableCell>Cidade</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((supplier) => (
                  <TableRow
                    key={supplier.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/suppliers/${supplier.id}`)}
                  >
                    <TableCell>{supplier.code}</TableCell>
                    <TableCell>{supplier.type}</TableCell>
                    <TableCell>{supplier.legalName}</TableCell>
                    <TableCell>{formatDocument(supplier.type, supplier.document)}</TableCell>
                    <TableCell>
                      {supplier.city ?? '—'}
                      {supplier.state ? `/${supplier.state}` : ''}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={statusLabel(supplier.status)}
                        color={supplier.status === 'ACTIVE' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <CanAccess
                        anyOf={[PERMISSIONS.SUPPLIER_UPDATE, PERMISSIONS.SUPPLIER_DELETE]}
                      >
                        <Button
                          size="small"
                          onClick={(e) => void toggleStatus(supplier.id, supplier.status, e)}
                          disabled={activateMutation.isPending || inactivateMutation.isPending}
                        >
                          {supplier.status === 'ACTIVE' ? 'Inativar' : 'Ativar'}
                        </Button>
                      </CanAccess>
                    </TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum fornecedor encontrado.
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
              onRowsPerPageChange={(e) => {
                setRowsPerPage(Number(e.target.value));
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
