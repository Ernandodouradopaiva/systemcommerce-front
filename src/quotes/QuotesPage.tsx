import AddIcon from '@mui/icons-material/Add';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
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
import { QUOTE_STATUS_LABELS, type QuoteStatus } from '@/quotes/types';
import { useQuotesQuery } from '@/quotes/useQuotes';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney } from '@/utils/format';

export function QuotesPage() {
  const navigate = useNavigate();
  const { showError } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [status, setStatus] = useState<QuoteStatus | ''>('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState({ status: '' as QuoteStatus | '', search: '' });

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

  const query = useQuotesQuery(params);

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Orçamentos"
        description="Orçamentos comerciais. Totais oficiais vêm sempre da API."
        actions={
          <Stack direction="row" spacing={1}>
            <CanAccess permission={PERMISSIONS.QUOTE_READ}>
              <Button
                component={RouterLink}
                to="/quotes/dashboard"
                variant="outlined"
                startIcon={<BarChartOutlinedIcon />}
              >
                Dashboard de conversão
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_CREATE}>
              <Button
                component={RouterLink}
                to="/quotes/new"
                variant="contained"
                startIcon={<AddIcon />}
              >
                Novo orçamento
              </Button>
            </CanAccess>
          </Stack>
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
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel id="quote-status">Status</InputLabel>
            <Select
              labelId="quote-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as QuoteStatus | '')}
            >
              <MenuItem value="">Todos</MenuItem>
              {(Object.keys(QUOTE_STATUS_LABELS) as QuoteStatus[]).map((s) => (
                <MenuItem key={s} value={s}>
                  {QUOTE_STATUS_LABELS[s]}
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
          <PageLoader label="Carregando orçamentos..." />
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Loja</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Validade</TableCell>
                  <TableCell align="right">Total (API)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((quote) => (
                  <TableRow
                    key={quote.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/quotes/${quote.id}`)}
                  >
                    <TableCell>{quote.quoteNumber}</TableCell>
                    <TableCell>{quote.storeCode}</TableCell>
                    <TableCell>{quote.customerName ?? '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={QUOTE_STATUS_LABELS[quote.status]} />
                    </TableCell>
                    <TableCell>{quote.validUntil ?? '—'}</TableCell>
                    <TableCell align="right">{formatMoney(quote.totalAmount)}</TableCell>
                  </TableRow>
                ))}
                {(query.data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum orçamento encontrado.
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
