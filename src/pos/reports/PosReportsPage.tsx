import DownloadIcon from '@mui/icons-material/Download';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { localInputToIso } from '@/inventory/inventoryLabels';
import {
  POS_REPORT_OPTIONS,
  posReportsApi,
  type PosAggRow,
  type PosPeriodRow,
  type PosReportType,
} from '@/pos/reports/posReportsApi';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Relatórios do PDV — números oficiais da API; filtros e paginação no backend.
 */
export function PosReportsPage() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const { showError, showMessage } = useGlobalError();

  const [reportType, setReportType] = useState<PosReportType>('SALES_BY_OPERATOR');
  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const [storeId, setStoreId] = useState('');
  const [terminalId, setTerminalId] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [rows, setRows] = useState<(PosAggRow | PosPeriodRow)[]>([]);
  const [totalElements, setTotalElements] = useState(0);

  const [applied, setApplied] = useState({
    reportType: 'SALES_BY_OPERATOR' as PosReportType,
    from: '',
    to: '',
    storeId: '',
    terminalId: '',
  });

  const isPeriod =
    applied.reportType === 'SALES_BY_PERIOD' || applied.reportType === 'SALES_BY_HOUR';

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      from: applied.from || undefined,
      to: applied.to || undefined,
      storeId: applied.storeId || undefined,
      terminalId: applied.terminalId || undefined,
    }),
    [page, rowsPerPage, applied],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const response = await posReportsApi.aggregate(applied.reportType, params);
        if (cancelled) return;
        setRows(response.data.data ?? []);
        setTotalElements(response.data.page?.totalElements ?? 0);
      } catch (error) {
        if (!cancelled) showError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applied, params, showError]);

  const applyFilters = () => {
    setApplied({
      reportType,
      from: fromLocal ? localInputToIso(fromLocal) || '' : '',
      to: toLocal ? localInputToIso(toLocal) || '' : '',
      storeId: storeId.trim(),
      terminalId: terminalId.trim(),
    });
    setPage(0);
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const response = await posReportsApi.exportCsv(applied.reportType, {
        from: applied.from || undefined,
        to: applied.to || undefined,
        storeId: applied.storeId || undefined,
        terminalId: applied.terminalId || undefined,
      });
      downloadBlob(response.data as Blob, `pdv-${applied.reportType.toLowerCase()}.csv`);
      showMessage('Exportação CSV gerada', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setExporting(false);
    }
  };

  const exportPdf = async () => {
    setExporting(true);
    try {
      const response = await posReportsApi.exportPdf(applied.reportType, {
        from: applied.from || undefined,
        to: applied.to || undefined,
        storeId: applied.storeId || undefined,
        terminalId: applied.terminalId || undefined,
      });
      downloadBlob(response.data as Blob, `pdv-${applied.reportType.toLowerCase()}.pdf`);
      showMessage('Exportação PDF gerada pela API', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setExporting(false);
    }
  };

  const aggColumns: DataTableColumn<PosAggRow>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code ?? '—' },
    { id: 'name', label: 'Nome', render: (r) => r.name ?? '—' },
    { id: 'count', label: 'Qtd', align: 'right', render: (r) => String(r.count) },
    {
      id: 'quantity',
      label: 'Itens',
      align: 'right',
      render: (r) => (r.quantity != null ? formatQuantity(r.quantity) : '—'),
    },
    {
      id: 'total',
      label: 'Total',
      align: 'right',
      render: (r) => formatMoney(r.totalAmount),
    },
    {
      id: 'ticket',
      label: 'Ticket',
      align: 'right',
      render: (r) => (r.averageTicket != null ? formatMoney(r.averageTicket) : '—'),
    },
    {
      id: 'discount',
      label: 'Desconto',
      align: 'right',
      render: (r) => (r.discountAmount != null ? formatMoney(r.discountAmount) : '—'),
    },
  ];

  const periodColumns: DataTableColumn<PosPeriodRow>[] = [
    { id: 'date', label: 'Data', render: (r) => r.periodDate },
    {
      id: 'hour',
      label: 'Hora',
      render: (r) => (r.hour != null ? `${r.hour}h` : '—'),
    },
    { id: 'count', label: 'Vendas', align: 'right', render: (r) => String(r.saleCount) },
    {
      id: 'total',
      label: 'Total',
      align: 'right',
      render: (r) => formatMoney(r.totalAmount),
    },
    {
      id: 'ticket',
      label: 'Ticket',
      align: 'right',
      render: (r) => formatMoney(r.averageTicket),
    },
  ];

  return (
    <Paper sx={{ p: { xs: 2, md: 3 } }} data-testid="pos-reports-page">
      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={1}
        >
          <Box>
            <Typography variant="h4">Relatórios do PDV</Typography>
            <Typography color="text.secondary">
              Totais oficiais da API — filtros e paginação no servidor.
            </Typography>
          </Box>
          <CanAccess permission={PERMISSIONS.POS_REPORT_EXPORT}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => void exportCsv()}
                disabled={exporting || loading}
              >
                Exportar CSV
              </Button>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => void exportPdf()}
                disabled={exporting || loading}
              >
                Exportar PDF
              </Button>
            </Stack>
          </CanAccess>
        </Stack>

        <FilterBar
          onApply={applyFilters}
          onClear={() => {
            setFromLocal('');
            setToLocal('');
            setStoreId('');
            setTerminalId('');
            setReportType('SALES_BY_OPERATOR');
            setApplied({
              reportType: 'SALES_BY_OPERATOR',
              from: '',
              to: '',
              storeId: '',
              terminalId: '',
            });
            setPage(0);
          }}
        >
          <FormControl size="small" sx={{ minWidth: compact ? '100%' : 220 }}>
            <InputLabel>Relatório</InputLabel>
            <Select
              label="Relatório"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as PosReportType)}
            >
              {POS_REPORT_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            size="small"
            type="datetime-local"
            label="De"
            InputLabelProps={{ shrink: true }}
            value={fromLocal}
            onChange={(e) => setFromLocal(e.target.value)}
          />
          <TextField
            size="small"
            type="datetime-local"
            label="Até"
            InputLabelProps={{ shrink: true }}
            value={toLocal}
            onChange={(e) => setToLocal(e.target.value)}
          />
          <TextField
            size="small"
            label="Loja (UUID)"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            sx={{ minWidth: 200 }}
          />
          <TextField
            size="small"
            label="Terminal (UUID)"
            value={terminalId}
            onChange={(e) => setTerminalId(e.target.value)}
            sx={{ minWidth: 200 }}
          />
        </FilterBar>

        {loading ? (
          <InlineLoader />
        ) : isPeriod ? (
          <DataTable
            columns={periodColumns}
            rows={rows as PosPeriodRow[]}
            rowKey={(r) => `${r.periodDate}-${r.hour ?? 'd'}-${r.saleCount}`}
          />
        ) : (
          <DataTable
            columns={aggColumns}
            rows={rows as PosAggRow[]}
            rowKey={(r) => r.id ?? `${r.code}-${r.name}-${r.count}`}
          />
        )}

        <ServerPagination
          page={page}
          rowsPerPage={rowsPerPage}
          totalElements={totalElements}
          onPageChange={setPage}
          onRowsPerPageChange={(size) => {
            setRowsPerPage(size);
            setPage(0);
          }}
        />
      </Stack>
    </Paper>
  );
}
