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
import {
  SUPPLIER_RETURN_STATUS_LABELS,
  type SupplierReturnStatus,
} from '@/supplierReturns/types';
import { useSupplierReturnsQuery } from '@/supplierReturns/useSupplierReturns';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

const STATUS_OPTIONS: Array<{ value: SupplierReturnStatus | ''; label: string }> = [
  { value: '', label: 'Todos os status' },
  ...(Object.keys(SUPPLIER_RETURN_STATUS_LABELS) as SupplierReturnStatus[]).map((status) => ({
    value: status,
    label: SUPPLIER_RETURN_STATUS_LABELS[status],
  })),
];

export function SupplierReturnsPage() {
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const [status, setStatus] = useState<SupplierReturnStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  useEffect(() => {
    setPage(0);
  }, [status, search, currentStoreId]);

  const params = useMemo(
    () => ({
      page,
      size,
      status: status || undefined,
      storeId: currentStoreId || undefined,
      search: search || undefined,
    }),
    [page, size, status, currentStoreId, search],
  );

  const query = useSupplierReturnsQuery(params);
  const data = query.data;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Devoluções a fornecedor"
        description="Devolução de mercadoria ao fornecedor. Baixa de estoque ocorre apenas na conclusão, pela API."
        actions={
          <CanAccess permission={PERMISSIONS.SUPPLIER_RETURN_CREATE}>
            <Button
              component={RouterLink}
              to="/supplier-returns/new"
              variant="contained"
              startIcon={<AddIcon />}
            >
              Nova devolução
            </Button>
          </CanAccess>
        }
      />

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mb={2}>
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as SupplierReturnStatus | '')}
            >
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Buscar (número, fornecedor)"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1 }} /> }}
            sx={{ minWidth: 260 }}
          />
        </Stack>

        {query.isLoading ? (
          <PageLoader label="Carregando devoluções..." />
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Fornecedor</TableCell>
                  <TableCell>Depósito</TableCell>
                  <TableCell>Motivo</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.data ?? []).map((item) => (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/supplier-returns/${item.id}`)}
                  >
                    <TableCell>{item.returnNumber}</TableCell>
                    <TableCell>{item.supplierName}</TableCell>
                    <TableCell>{item.warehouseCode}</TableCell>
                    <TableCell>{item.reasonNotes ?? '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={SUPPLIER_RETURN_STATUS_LABELS[item.status]} />
                    </TableCell>
                  </TableRow>
                ))}
                {(data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhuma devolução encontrada.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={data?.page.totalElements ?? 0}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={size}
              onRowsPerPageChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
              labelRowsPerPage="Itens por página"
            />
          </>
        )}
      </Paper>
    </Stack>
  );
}
