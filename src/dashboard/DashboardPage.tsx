import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { useDashboardQuery } from '@/dashboard/useDashboard';
import type { NamedAmountMetric } from '@/dashboard/types';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { paymentMethodLabel } from '@/payments/paymentLabels';
import { saleStatusLabel } from '@/sales/saleLabels';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatMoney, formatQuantity } from '@/utils/format';

function MetricCard({
  title,
  primary,
  secondary,
}: {
  title: string;
  primary: string;
  secondary?: string;
}) {
  return (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: 'linear-gradient(90deg, #2563EB 0%, #7C3AED 55%, #9333EA 100%)',
        }}
      />
      <CardContent sx={{ pt: 2.5 }}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.06em' }}>
          {title}
        </Typography>
        <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
          {primary}
        </Typography>
        {secondary ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {secondary}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { showError } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [periodDays, setPeriodDays] = useState(14);
  const [topLimit, setTopLimit] = useState(5);
  const [applied, setApplied] = useState({ periodDays: 14, topLimit: 5 });

  const params = useMemo(
    () => ({
      periodDays: applied.periodDays,
      topLimit: applied.topLimit,
      storeId: isConsolidated ? undefined : currentStoreId ?? undefined,
      scope: isConsolidated ? ('MULTI' as const) : undefined,
    }),
    [applied, currentStoreId, isConsolidated],
  );

  const query = useDashboardQuery(params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const data = query.data;

  const productColumns: DataTableColumn<NamedAmountMetric>[] = [
    {
      id: 'sku',
      label: 'SKU',
      render: (row) => row.code ?? '—',
    },
    {
      id: 'name',
      label: 'Produto',
      render: (row) => row.name,
    },
    {
      id: 'qty',
      label: 'Qtd',
      align: 'right',
      render: (row) => formatQuantity(row.quantityOrCount),
    },
    {
      id: 'amount',
      label: 'Total (API)',
      align: 'right',
      render: (row) => formatMoney(row.amount),
    },
  ];

  const periodSeries = data?.salesByPeriod ?? [];
  const statusSeries = data?.salesByStatus ?? [];
  const methodSeries = data?.receiptsByPaymentMethod ?? [];

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Dashboard"
        description="Indicadores consolidados pela API. O front apenas exibe — sem recalcular totais."
      />

      <FilterBar
        onApply={() => setApplied({ periodDays, topLimit })}
        onClear={() => {
          setPeriodDays(14);
          setTopLimit(5);
          setApplied({ periodDays: 14, topLimit: 5 });
        }}
      >
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel id="dash-period">Período do gráfico</InputLabel>
          <Select
            labelId="dash-period"
            label="Período do gráfico"
            value={periodDays}
            onChange={(event) => setPeriodDays(Number(event.target.value))}
            inputProps={{ 'aria-label': 'Período do gráfico em dias' }}
          >
            <MenuItem value={7}>Últimos 7 dias</MenuItem>
            <MenuItem value={14}>Últimos 14 dias</MenuItem>
            <MenuItem value={30}>Últimos 30 dias</MenuItem>
            <MenuItem value={90}>Últimos 90 dias</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="dash-top">Top</InputLabel>
          <Select
            labelId="dash-top"
            label="Top"
            value={topLimit}
            onChange={(event) => setTopLimit(Number(event.target.value))}
            inputProps={{ 'aria-label': 'Quantidade do ranking' }}
          >
            <MenuItem value={5}>Top 5</MenuItem>
            <MenuItem value={10}>Top 10</MenuItem>
            <MenuItem value={20}>Top 20</MenuItem>
          </Select>
        </FormControl>
      </FilterBar>

      {query.isLoading ? <InlineLoader label="Carregando indicadores da API..." /> : null}

      {!query.isLoading && !data ? (
        <Alert severity="info">Sem dados de dashboard disponíveis.</Alert>
      ) : null}

      {data ? (
        <>
          <Typography variant="caption" color="text.secondary">
            Gerado em {formatDateTime(data.generatedAt)} (UTC na API)
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                title="Vendas do dia"
                primary={formatMoney(data.salesToday.totalAmount)}
                secondary={`${data.salesToday.count} venda(s)`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                title="Vendas do mês"
                primary={formatMoney(data.salesMonth.totalAmount)}
                secondary={`${data.salesMonth.count} venda(s)`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                title="Ticket médio (mês)"
                primary={formatMoney(data.averageTicketMonth)}
                secondary="Calculado pela API"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                title="Estoque abaixo do mínimo"
                primary={String(data.stockBelowMinimumCount)}
                secondary="Produtos"
              />
            </Grid>
          </Grid>

          {data.stockBelowMinimumCount > 0 ? (
            <Alert
              severity="warning"
              icon={<WarningAmberIcon />}
              action={
                <Button
                  color="inherit"
                  size="small"
                  component={RouterLink}
                  to="/reports"
                  state={{ reportType: 'inventory-below-minimum' }}
                >
                  Ver relatório
                </Button>
              }
            >
              A API reporta {data.stockBelowMinimumCount} produto(s) com saldo abaixo do mínimo.
            </Alert>
          ) : null}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Paper sx={{ p: 2, height: '100%', minHeight: 320 }}>
                <Typography variant="h6" gutterBottom>
                  Vendas por período
                </Typography>
                {periodSeries.length === 0 ? (
                  <Alert severity="info">Sem vendas no período selecionado.</Alert>
                ) : (
                  <LineChart
                    height={280}
                    series={[
                      {
                        data: periodSeries.map((item) => Number(item.totalAmount)),
                        label: 'Total (API)',
                        area: true,
                      },
                    ]}
                    xAxis={[
                      {
                        scaleType: 'point',
                        data: periodSeries.map((item) => item.day),
                      },
                    ]}
                    margin={{ left: 70, right: 20, top: 20, bottom: 40 }}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper sx={{ p: 2, height: '100%', minHeight: 320 }}>
                <Typography variant="h6" gutterBottom>
                  Vendas por status (mês)
                </Typography>
                {statusSeries.length === 0 ? (
                  <Alert severity="info">Sem dados de status.</Alert>
                ) : (
                  <PieChart
                    height={260}
                    series={[
                      {
                        data: statusSeries.map((item, index) => ({
                          id: index,
                          value: Number(item.totalAmount),
                          label: saleStatusLabel(item.status),
                        })),
                        innerRadius: 40,
                      },
                    ]}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2, minHeight: 300 }}>
                <Typography variant="h6" gutterBottom>
                  Recebimentos por forma (mês)
                </Typography>
                {methodSeries.length === 0 ? (
                  <Alert severity="info">Sem recebimentos confirmados no mês.</Alert>
                ) : (
                  <BarChart
                    height={240}
                    layout="horizontal"
                    series={[
                      {
                        data: methodSeries.map((item) => Number(item.totalAmount)),
                        label: 'Total (API)',
                      },
                    ]}
                    yAxis={[
                      {
                        data: methodSeries.map((item) => paymentMethodLabel(item.method)),
                        scaleType: 'band',
                        width: 120,
                      },
                    ]}
                    margin={{ left: 10, right: 20, top: 20, bottom: 20 }}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2, minHeight: 300 }}>
                <Typography variant="h6" gutterBottom>
                  Produtos mais vendidos (mês)
                </Typography>
                <DataTable
                  ariaLabel="Produtos mais vendidos"
                  columns={productColumns}
                  rows={data.topProducts}
                  rowKey={(row) => row.id}
                  emptyMessage="Nenhum produto vendido no período."
                />
              </Paper>
            </Grid>
          </Grid>
        </>
      ) : null}
    </Stack>
  );
}
