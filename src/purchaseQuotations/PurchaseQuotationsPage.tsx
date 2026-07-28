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
  PURCHASE_QUOTATION_STATUS_LABELS,
  type PurchaseQuotationStatus,
} from '@/purchaseQuotations/types';
import { usePurchaseQuotationsQuery } from '@/purchaseQuotations/usePurchaseQuotations';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function PurchaseQuotationsPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [status, setStatus] = useState<PurchaseQuotationStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({ status: '' as PurchaseQuotationStatus | '', search: '' });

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

  const query = usePurchaseQuotationsQuery(params);

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Cotações de compra"
        description="Cotação multifornecedor. Comparativo, seleção e geração de pedidos são decididos pela API."
        actions={
          <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_CREATE}>
            <Button
              component={RouterLink}
              to="/purchase-quotations/new"
              variant="contained"
              startIcon={<AddIcon />}
            >
              Nova cotação
            </Button>
          </CanAccess>
        }
      />

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
          <TextField
            label="Número"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 200, flex: 1 }}
          />
          <FormControl sx={{ minWidth: 220 }}>
            <InputLabel id="pq-status">Status</InputLabel>
            <Select
              labelId="pq-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PurchaseQuotationStatus | '')}
            >
              <MenuItem value="">Todos</MenuItem>
              {(Object.keys(PURCHASE_QUOTATION_STATUS_LABELS) as PurchaseQuotationStatus[]).map((s) => (
                <MenuItem key={s} value={s}>
                  {PURCHASE_QUOTATION_STATUS_LABELS[s]}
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
          <PageLoader label="Carregando cotações de compra..." />
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Loja</TableCell>
                  <TableCell>Solicitação de origem</TableCell>
                  <TableCell>Fornecedores</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((quotation) => (
                  <TableRow
                    key={quotation.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/purchase-quotations/${quotation.id}`)}
                  >
                    <TableCell>{quotation.quotationNumber}</TableCell>
                    <TableCell>{quotation.storeCode}</TableCell>
                    <TableCell>{quotation.purchaseRequestNumber ?? '—'}</TableCell>
                    <TableCell>{quotation.suppliers.length}</TableCell>
                    <TableCell>
                      <Chip size="small" label={PURCHASE_QUOTATION_STATUS_LABELS[quotation.status]} />
                    </TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhuma cotação de compra encontrada.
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
