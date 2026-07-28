import { Alert, Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { QUOTE_STATUS_LABELS, type QuoteStatus } from '@/quotes/types';
import { useQuoteConversionDashboardQuery } from '@/quotes/useQuotes';
import { useCurrentStore } from '@/storeContext/StoreContext';

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography color="text.secondary" variant="caption">
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700}>
        {value}
      </Typography>
    </Paper>
  );
}

export function QuoteConversionDashboardPage() {
  const { currentStoreId, isConsolidated } = useCurrentStore();
  const { showError } = useGlobalError();
  const query = useQuoteConversionDashboardQuery(
    !isConsolidated && currentStoreId ? currentStoreId : undefined,
  );

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Dashboard de conversão de orçamentos"
        description="Métricas oficiais calculadas pela API — contagem por status e taxa de conversão."
        actions={
          <Button component={RouterLink} to="/quotes" variant="outlined">
            Voltar aos orçamentos
          </Button>
        }
      />

      {query.isLoading ? (
        <PageLoader label="Carregando métricas..." />
      ) : query.isError || !query.data ? (
        <Alert severity="error">Não foi possível carregar as métricas de conversão.</Alert>
      ) : (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard label="Total de orçamentos" value={query.data.totalQuotes} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard label="Convertidos" value={query.data.convertedCount} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard label="Parcialmente convertidos" value={query.data.partiallyConvertedCount} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                label="Taxa de conversão (API)"
                value={`${query.data.conversionRatePercent}%`}
              />
            </Grid>
          </Grid>

          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" mb={2}>
              Contagem por status
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Object.entries(query.data.countByStatus).map(([status, count]) => (
                <Chip
                  key={status}
                  label={`${QUOTE_STATUS_LABELS[status as QuoteStatus] ?? status}: ${count}`}
                  variant="outlined"
                />
              ))}
              {Object.keys(query.data.countByStatus).length === 0 ? (
                <Typography color="text.secondary">Sem dados para o filtro atual.</Typography>
              ) : null}
            </Box>
          </Paper>
        </Stack>
      )}
    </Stack>
  );
}
