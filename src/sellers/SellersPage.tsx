import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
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
import { useNavigate } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { employeesApi } from '@/employees/employeesApi';
import type { Employee } from '@/employees/types';
import { formatPercent, sellerStatusColor, sellerStatusLabel } from '@/sellers/types';
import {
  useEnableSellerMutation,
  useSellersByStoreQuery,
  useSellersQuery,
} from '@/sellers/useSellers';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function SellersPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const { currentStoreId, currentStore, isConsolidated } = useCurrentStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [enableOpen, setEnableOpen] = useState(false);

  const listParams = useMemo(
    () => ({ page, size: rowsPerPage, search: appliedSearch }),
    [page, rowsPerPage, appliedSearch],
  );

  const paginatedQuery = useSellersQuery(
    isConsolidated ? null : currentStoreId,
    listParams,
    isConsolidated,
  );
  const byStoreQuery = useSellersByStoreQuery(isConsolidated ? null : currentStoreId);
  const query = isConsolidated ? paginatedQuery : byStoreQuery;

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const rows = isConsolidated
    ? (paginatedQuery.data?.data ?? [])
    : (byStoreQuery.data ?? []);

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        gap={2}
      >
        <Box>
          <Typography variant="h4">Vendedores</Typography>
          <Typography color="text.secondary">
            Autorização comercial por loja. Limites de desconto vêm da API.
          </Typography>
        </Box>
        <CanAccess permission={PERMISSIONS.SELLER_CREATE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEnableOpen(true)}>
            Habilitar vendedor
          </Button>
        </CanAccess>
      </Stack>

      {!isConsolidated && currentStore ? (
        <Alert severity="info" variant="outlined">
          Vendedores autorizados na loja: {currentStore.storeCode} — {currentStore.storeName}
        </Alert>
      ) : null}

      {isConsolidated ? (
        <Paper sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              fullWidth
              label="Pesquisar"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              inputProps={{ 'aria-label': 'Pesquisar vendedores' }}
            />
            <Button
              variant="contained"
              startIcon={<SearchIcon />}
              onClick={() => {
                setPage(0);
                setAppliedSearch(search.trim());
              }}
            >
              Filtrar
            </Button>
          </Stack>
        </Paper>
      ) : null}

      <Paper>
        {query.isLoading ? (
          <PageLoader label="Carregando vendedores..." />
        ) : (
          <>
            <Table size="small" aria-label="Lista de vendedores">
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Profissional</TableCell>
                  <TableCell>Matrícula</TableCell>
                  <TableCell>Limite desconto</TableCell>
                  <TableCell>Situação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((seller) => (
                  <TableRow
                    key={seller.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/sellers/${seller.id}`)}
                  >
                    <TableCell>{seller.sellerCode}</TableCell>
                    <TableCell>{seller.employeeName ?? '—'}</TableCell>
                    <TableCell>{seller.employeeRegistration ?? '—'}</TableCell>
                    <TableCell>{formatPercent(seller.maxDiscountPercent)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={sellerStatusLabel(seller.status)}
                        color={sellerStatusColor(seller.status)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum vendedor encontrado.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
            {isConsolidated ? (
              <TablePagination
                component="div"
                count={paginatedQuery.data?.page.totalElements ?? 0}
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
            ) : null}
          </>
        )}
      </Paper>

      <EnableSellerDialog open={enableOpen} onClose={() => setEnableOpen(false)} />
    </Stack>
  );
}

function EnableSellerDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId } = useCurrentStore();
  const enableMutation = useEnableSellerMutation(currentStoreId);

  const [employeeSearch, setEmployeeSearch] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [sellerCode, setSellerCode] = useState('');
  const [maxDiscountPercent, setMaxDiscountPercent] = useState('');
  const [defaultCommissionPercent, setDefaultCommissionPercent] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) {
      setEmployeeSearch('');
      setEmployees([]);
      setEmployeeId('');
      setSellerCode('');
      setMaxDiscountPercent('');
      setDefaultCommissionPercent('');
      setNotes('');
    }
  }, [open]);

  const searchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const response = await employeesApi.list({
        search: employeeSearch.trim(),
        size: 20,
        storeId: currentStoreId ?? undefined,
      });
      setEmployees(response.data.data.filter((e) => e.canSell !== false));
    } catch (error) {
      showError(error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const onSubmit = async () => {
    if (!employeeId || !sellerCode.trim()) {
      showMessage('Profissional e código são obrigatórios', 'warning');
      return;
    }
    try {
      await enableMutation.mutateAsync({
        employeeId,
        sellerCode: sellerCode.trim(),
        maxDiscountPercent: maxDiscountPercent ? Number(maxDiscountPercent) : undefined,
        defaultCommissionPercent: defaultCommissionPercent
          ? Number(defaultCommissionPercent)
          : undefined,
        notes: notes.trim() || undefined,
      });
      showMessage('Vendedor habilitado com sucesso', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={enableMutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Habilitar vendedor</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <Stack direction="row" spacing={1}>
            <TextField
              label="Buscar profissional"
              value={employeeSearch}
              onChange={(event) => setEmployeeSearch(event.target.value)}
              fullWidth
            />
            <Button variant="outlined" onClick={() => void searchEmployees()} disabled={loadingEmployees}>
              Buscar
            </Button>
          </Stack>
          <FormControl fullWidth>
            <InputLabel id="enable-seller-employee">Profissional</InputLabel>
            <Select
              labelId="enable-seller-employee"
              label="Profissional"
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
            >
              {employees.map((employee) => (
                <MenuItem key={employee.id} value={employee.id}>
                  {employee.registrationNumber} — {employee.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Código do vendedor"
            value={sellerCode}
            onChange={(event) => setSellerCode(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Limite de desconto (%)"
            type="number"
            value={maxDiscountPercent}
            onChange={(event) => setMaxDiscountPercent(event.target.value)}
            inputProps={{ min: 0, max: 100, step: 0.01 }}
            fullWidth
          />
          <TextField
            label="Comissão padrão (%)"
            type="number"
            value={defaultCommissionPercent}
            onChange={(event) => setDefaultCommissionPercent(event.target.value)}
            inputProps={{ min: 0, max: 100, step: 0.01 }}
            fullWidth
          />
          <TextField
            label="Observações"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={enableMutation.isPending}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={() => void onSubmit()} disabled={enableMutation.isPending}>
          Habilitar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
