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
import {
  PURCHASE_ORDER_STATUS_LABELS,
  type PurchaseOrderStatus,
} from '@/purchaseOrders/types';
import { usePurchaseOrdersQuery } from '@/purchaseOrders/usePurchaseOrders';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney } from '@/utils/format';

export function PurchaseOrdersPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [status, setStatus] = useState<PurchaseOrderStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({ status: '' as PurchaseOrderStatus | '', search: '' });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      status: applied.status,
      search: applied.search,
      storeId: !isConsolidated && currentStoreId ? currentStoreId : undefined,
    }),
    [page, rowsPerPage, applied, currentStoreId, isConsolidated],
  );

  const query = usePurchaseOrdersQuery(params);

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Pedidos de compra"
        description="Compras e recebimentos. Totais e status oficiais vêm sempre da API."
        actions={
          <CanAccess permission={PERMISSIONS.PURCHASE_CREATE}>
            <Button
              component={RouterLink}
              to="/purchase-orders/new"
              variant="contained"
              startIcon={<AddIcon />}
            >
              Novo pedido
            </Button>
          </CanAccess>
        }
      />

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
          <TextField
            label="Número / fornecedor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 200, flex: 1 }}
          />
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel id="po-status">Status</InputLabel>
            <Select
              labelId="po-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PurchaseOrderStatus | '')}
            >
              <MenuItem value="">Todos</MenuItem>
              {(Object.keys(PURCHASE_ORDER_STATUS_LABELS) as PurchaseOrderStatus[]).map((s) => (
                <MenuItem key={s} value={s}>
                  {PURCHASE_ORDER_STATUS_LABELS[s]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={() => {
              setPage(0);
              setApplied({ status, search });
            }}
          >
            Filtrar
          </Button>
          <Button
            variant="text"
            onClick={() => {
              setStatus('');
              setSearch('');
              setPage(0);
              setApplied({ status: '', search: '' });
            }}
          >
            Limpar
          </Button>
        </Stack>
      </Paper>

      <Paper>
        {query.isLoading ? (
          <PageLoader label="Carregando pedidos de compra..." />
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Loja</TableCell>
                  <TableCell>Fornecedor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total (API)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((order) => (
                  <TableRow
                    key={order.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/purchase-orders/${order.id}`)}
                  >
                    <TableCell>{order.orderNumber}</TableCell>
                    <TableCell>{order.storeCode}</TableCell>
                    <TableCell>{order.supplierName}</TableCell>
                    <TableCell>
                      <Chip size="small" label={PURCHASE_ORDER_STATUS_LABELS[order.status]} />
                    </TableCell>
                    <TableCell align="right">{formatMoney(order.totalAmount)}</TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum pedido de compra encontrado.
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
