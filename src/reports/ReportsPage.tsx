import DownloadIcon from '@mui/icons-material/Download';
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { formatDateTime, localInputToIso, movementTypeLabel } from '@/inventory/inventoryLabels';
import { PAYMENT_METHOD_OPTIONS, paymentMethodLabel } from '@/payments/paymentLabels';
import { downloadReportCsv, reportSupportsCsv } from '@/reports/downloadCsv';
import { REPORT_OPTIONS, reportLabel } from '@/reports/reportLabels';
import type {
  AggregationReportRow,
  CustomerReportRow,
  InventoryReportRow,
  PaymentReportRow,
  ReportType,
  SaleReportRow,
  StockMovementReportRow,
} from '@/reports/types';
import { useReportQuery } from '@/reports/useReports';
import { SALE_STATUS_OPTIONS, saleStatusLabel } from '@/sales/saleLabels';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatMoney, formatQuantity } from '@/utils/format';

type LocationState = { reportType?: ReportType };

export function ReportsPage() {
  const location = useLocation();
  const initialType =
    (location.state as LocationState | null)?.reportType ?? ('sales' as ReportType);

  const { showError, showMessage } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [reportType, setReportType] = useState<ReportType>(initialType);
  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [movementType, setMovementType] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [exporting, setExporting] = useState(false);

  const [applied, setApplied] = useState({
    reportType: initialType,
    from: '',
    to: '',
    status: '',
    method: '',
    movementType: '',
  });

  useEffect(() => {
    const next = (location.state as LocationState | null)?.reportType;
    if (next) {
      setReportType(next);
      setApplied((current) => ({ ...current, reportType: next }));
      setPage(0);
    }
  }, [location.state]);

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      from: applied.from || undefined,
      to: applied.to || undefined,
      status: applied.status || undefined,
      method: applied.method || undefined,
      type: applied.movementType || undefined,
      storeId: isConsolidated ? undefined : currentStoreId ?? undefined,
      scope: isConsolidated ? ('MULTI' as const) : undefined,
    }),
    [page, rowsPerPage, applied, currentStoreId, isConsolidated],
  );

  const query = useReportQuery(applied.reportType, params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const needsPeriod =
    REPORT_OPTIONS.find((item) => item.value === applied.reportType)?.needsPeriod ?? true;

  const onExport = async () => {
    if (!reportSupportsCsv(applied.reportType)) {
      showMessage('Este relatório não possui CSV na API.', 'info');
      return;
    }
    setExporting(true);
    try {
      await downloadReportCsv(applied.reportType, params);
      showMessage('Exportação CSV iniciada', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setExporting(false);
    }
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
          <Typography variant="h4">Relatórios</Typography>
          <Typography color="text.secondary">
            Filtros e paginação no servidor. Valores e agregações vêm da API — sem recálculo no
            front.
          </Typography>
        </Box>
        {reportSupportsCsv(applied.reportType) ? (
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => void onExport()}
            disabled={exporting || query.isLoading}
          >
            Exportar CSV
          </Button>
        ) : null}
      </Stack>

      <FilterBar
        onApply={() => {
          setPage(0);
          setApplied({
            reportType,
            from: localInputToIso(fromLocal) ?? '',
            to: localInputToIso(toLocal) ?? '',
            status,
            method,
            movementType,
          });
        }}
        onClear={() => {
          setFromLocal('');
          setToLocal('');
          setStatus('');
          setMethod('');
          setMovementType('');
          setPage(0);
          setApplied({
            reportType,
            from: '',
            to: '',
            status: '',
            method: '',
            movementType: '',
          });
        }}
      >
        <FormControl sx={{ minWidth: 260 }}>
          <InputLabel id="report-type">Relatório</InputLabel>
          <Select
            labelId="report-type"
            label="Relatório"
            value={reportType}
            onChange={(event) => setReportType(event.target.value as ReportType)}
            inputProps={{ 'aria-label': 'Tipo de relatório' }}
          >
            {REPORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {needsPeriod ? (
          <>
            <TextField
              label="De"
              type="datetime-local"
              value={fromLocal}
              onChange={(event) => setFromLocal(event.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ 'aria-label': 'Data inicial' }}
            />
            <TextField
              label="Até"
              type="datetime-local"
              value={toLocal}
              onChange={(event) => setToLocal(event.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ 'aria-label': 'Data final' }}
            />
          </>
        ) : null}
        {reportType === 'sales' || reportType === 'payments' ? (
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel id="report-status">Status</InputLabel>
            <Select
              labelId="report-status"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              inputProps={{ 'aria-label': 'Status do relatório' }}
            >
              <MenuItem value="">Todos</MenuItem>
              {reportType === 'sales'
                ? SALE_STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))
                : ['PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED'].map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
            </Select>
          </FormControl>
        ) : null}
        {reportType === 'payments' ? (
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel id="report-method">Forma</InputLabel>
            <Select
              labelId="report-method"
              label="Forma"
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              inputProps={{ 'aria-label': 'Forma de pagamento' }}
            >
              <MenuItem value="">Todas</MenuItem>
              {PAYMENT_METHOD_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        ) : null}
        {reportType === 'inventory-movements' ? (
          <TextField
            label="Tipo movimento"
            value={movementType}
            onChange={(event) => setMovementType(event.target.value)}
            placeholder="ENTRY, SALE..."
            sx={{ minWidth: 160 }}
            inputProps={{ 'aria-label': 'Tipo de movimentação' }}
          />
        ) : null}
      </FilterBar>

      <Typography variant="h6">{reportLabel(applied.reportType)}</Typography>

      <Stack direction="row" gap={1} flexWrap="wrap">
        <Chip
          label={`Total de registros (API): ${query.data?.page.totalElements ?? 0}`}
          color="primary"
          variant="outlined"
        />
        {query.data?.page ? (
          <Chip
            label={`Página ${query.data.page.number + 1} de ${Math.max(query.data.page.totalPages, 1)}`}
            variant="outlined"
          />
        ) : null}
      </Stack>

      {query.isLoading ? <InlineLoader label="Carregando relatório..." /> : null}

      {!query.isLoading && (query.data?.data.length ?? 0) === 0 ? (
        <Alert severity="info">Nenhum registro para os filtros informados.</Alert>
      ) : null}

      {!query.isLoading && query.data && query.data.data.length > 0 ? (
        <>
          <ReportTable type={applied.reportType} rows={query.data.data} />
          <ServerPagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalElements={query.data.page.totalElements}
            onPageChange={setPage}
            onRowsPerPageChange={(size) => {
              setRowsPerPage(size);
              setPage(0);
            }}
          />
        </>
      ) : null}
    </Stack>
  );
}

function ReportTable({ type, rows }: { type: ReportType; rows: unknown[] }) {
  if (
    type === 'sales-by-customer' ||
    type === 'sales-by-product' ||
    type === 'sales-by-seller' ||
    type === 'top-sold' ||
    type === 'payments-by-method'
  ) {
    const columns: DataTableColumn<AggregationReportRow>[] = [
      { id: 'code', label: 'Código', render: (row) => row.code ?? '—' },
      { id: 'name', label: 'Nome', render: (row) => row.name ?? '—' },
      {
        id: 'count',
        label: 'Qtd',
        align: 'right',
        render: (row) =>
          row.quantity && Number(row.quantity) !== 0
            ? formatQuantity(row.quantity)
            : String(row.count),
      },
      {
        id: 'amount',
        label: 'Total (API)',
        align: 'right',
        render: (row) => formatMoney(row.amount),
      },
    ];
    return (
      <DataTable
        ariaLabel="Relatório agregado"
        columns={columns}
        rows={rows as AggregationReportRow[]}
        rowKey={(row) => row.id ?? `${row.code ?? 'x'}-${row.name ?? 'y'}-${row.amount}`}
        emptyMessage="Sem dados."
      />
    );
  }

  if (type === 'sales') {
    const columns: DataTableColumn<SaleReportRow>[] = [
      { id: 'number', label: 'Número', render: (row) => row.saleNumber },
      { id: 'date', label: 'Data', render: (row) => formatDateTime(row.saleDate) },
      { id: 'status', label: 'Status', render: (row) => saleStatusLabel(row.status) },
      { id: 'customer', label: 'Cliente', render: (row) => row.customerName ?? '—' },
      { id: 'seller', label: 'Vendedor', render: (row) => row.sellerName ?? '—' },
      {
        id: 'total',
        label: 'Total',
        align: 'right',
        render: (row) => formatMoney(row.totalAmount),
      },
    ];
    return (
      <DataTable
        ariaLabel="Relatório de vendas"
        columns={columns}
        rows={rows as SaleReportRow[]}
        rowKey={(row) => row.id}
        emptyMessage="Sem vendas."
      />
    );
  }

  if (type === 'inventory-current' || type === 'inventory-below-minimum') {
    const columns: DataTableColumn<InventoryReportRow>[] = [
      { id: 'sku', label: 'SKU', render: (row) => row.productSku },
      { id: 'name', label: 'Produto', render: (row) => row.productName },
      {
        id: 'qty',
        label: 'Saldo',
        align: 'right',
        render: (row) => formatQuantity(row.quantity),
      },
      {
        id: 'min',
        label: 'Mínimo',
        align: 'right',
        render: (row) => formatQuantity(row.minStock),
      },
      { id: 'unit', label: 'Unidade', render: (row) => row.unitOfMeasure },
    ];
    return (
      <DataTable
        ariaLabel="Relatório de estoque"
        columns={columns}
        rows={rows as InventoryReportRow[]}
        rowKey={(row) => row.inventoryId}
        emptyMessage="Sem itens de estoque."
      />
    );
  }

  if (type === 'inventory-movements') {
    const columns: DataTableColumn<StockMovementReportRow>[] = [
      { id: 'date', label: 'Data', render: (row) => formatDateTime(row.createdAt) },
      { id: 'sku', label: 'SKU', render: (row) => row.productSku },
      { id: 'name', label: 'Produto', render: (row) => row.productName },
      { id: 'type', label: 'Tipo', render: (row) => movementTypeLabel(row.type) },
      {
        id: 'qty',
        label: 'Qtd',
        align: 'right',
        render: (row) => formatQuantity(row.quantity),
      },
      {
        id: 'prev',
        label: 'Anterior',
        align: 'right',
        render: (row) => formatQuantity(row.previousQuantity),
      },
      {
        id: 'new',
        label: 'Posterior',
        align: 'right',
        render: (row) => formatQuantity(row.newQuantity),
      },
    ];
    return (
      <DataTable
        ariaLabel="Relatório de movimentações"
        columns={columns}
        rows={rows as StockMovementReportRow[]}
        rowKey={(row) => row.id}
        emptyMessage="Sem movimentações."
      />
    );
  }

  if (type === 'payments') {
    const columns: DataTableColumn<PaymentReportRow>[] = [
      { id: 'date', label: 'Data', render: (row) => formatDateTime(row.paidAt) },
      { id: 'sale', label: 'Venda', render: (row) => row.saleNumber },
      { id: 'method', label: 'Forma', render: (row) => paymentMethodLabel(row.method) },
      {
        id: 'amount',
        label: 'Valor',
        align: 'right',
        render: (row) => formatMoney(row.amount),
      },
      { id: 'status', label: 'Status', render: (row) => row.status },
    ];
    return (
      <DataTable
        ariaLabel="Relatório de pagamentos"
        columns={columns}
        rows={rows as PaymentReportRow[]}
        rowKey={(row) => row.id}
        emptyMessage="Sem pagamentos."
      />
    );
  }

  const columns: DataTableColumn<CustomerReportRow>[] = [
    { id: 'date', label: 'Cadastro', render: (row) => formatDateTime(row.createdAt) },
    { id: 'name', label: 'Nome', render: (row) => row.name },
    { id: 'document', label: 'Documento', render: (row) => row.document },
    { id: 'type', label: 'Tipo', render: (row) => row.type },
    { id: 'status', label: 'Status', render: (row) => row.status },
  ];
  return (
    <DataTable
      ariaLabel="Relatório de clientes"
      columns={columns}
      rows={rows as CustomerReportRow[]}
      rowKey={(row) => row.id}
      emptyMessage="Sem clientes."
    />
  );
}
