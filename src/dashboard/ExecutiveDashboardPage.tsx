import DownloadIcon from '@mui/icons-material/Download';
import { Alert, Box, Button, Grid, Paper, Stack, Typography } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { useExecutiveDashboardQuery } from '@/dashboard/useExecutiveDashboard';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatMoney } from '@/utils/format';

function KpiCard({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <Paper sx={{ p: 2.5, height: '100%' }}>
      <Typography color="text.secondary" variant="caption">
        {title}
      </Typography>
      <Typography variant="h5" fontWeight={700}>
        {value}
      </Typography>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      ) : null}
    </Paper>
  );
}

export function ExecutiveDashboardPage() {
  const { showError } = useGlobalError();
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const [exporting, setExporting] = useState(false);

  const params = useMemo(
    () => ({
      perspective: isConsolidated ? ('ORGANIZATION' as const) : ('STORE' as const),
      storeId: !isConsolidated && currentStoreId ? currentStoreId : undefined,
      timezone: 'UTC',
    }),
    [currentStoreId, isConsolidated],
  );

  const query = useExecutiveDashboardQuery(params);

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  async function handleExport() {
    try {
      setExporting(true);
      const { executiveDashboardApi } = await import('@/dashboard/executiveDashboardApi');
      const blob = await executiveDashboardApi.exportCsv(params);
      const url = URL.createObjectURL(blob.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'executive-dashboard.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      showError(e);
    } finally {
      setExporting(false);
    }
  }

  const data = query.data;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Dashboard executivo"
        description="Indicadores consolidados calculados na API — vendas, estoque, compras, caixa e canais."
        actions={
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            disabled={exporting || query.isLoading}
            onClick={() => void handleExport()}
          >
            Exportar CSV
          </Button>
        }
      />

      {query.isLoading ? (
        <PageLoader label="Carregando indicadores..." />
      ) : query.isError || !data ? (
        <Alert severity="error">Não foi possível carregar o dashboard executivo.</Alert>
      ) : (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard title="Faturamento" value={formatMoney(data.sales.revenue)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard title="Pedidos" value={String(data.sales.orderCount)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard title="Ticket médio" value={formatMoney(data.sales.averageTicket)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                title="Margem"
                value={`${data.sales.marginPercent}%`}
                subtitle={formatMoney(data.sales.marginAmount)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard title="Estoque (valor)" value={formatMoney(data.inventory.stockValue)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                title="Cobertura"
                value={`${data.inventory.coverageDays} dias`}
                subtitle={`Rupturas: ${data.inventory.stockoutCount}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard title="Compras" value={formatMoney(data.purchases.purchaseAmount)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                title="Caixa"
                value={String(data.cash.openSessionsCount)}
                subtitle={`Diferença: ${formatMoney(data.cash.cashDifferenceTotal)}`}
              />
            </Grid>
          </Grid>

          {data.revenueSeries.length > 0 ? (
            <Paper sx={{ p: 2.5 }}>
              <Typography variant="h6" mb={2}>
                Faturamento diário
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <LineChart
                  xAxis={[
                    {
                      data: data.revenueSeries.map((p) => p.label),
                      scaleType: 'band',
                    },
                  ]}
                  series={[
                    {
                      data: data.revenueSeries.map((p) => p.amount),
                      label: 'Faturamento',
                    },
                  ]}
                  height={300}
                />
              </Box>
            </Paper>
          ) : null}
        </Stack>
      )}
    </Stack>
  );
}
