import {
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
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { useCallback, useEffect, useState } from 'react';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { posTerminalsApi } from '@/pos/posTerminalsApi';
import type { PosTerminal } from '@/pos/types';
import { posReportsApi, type PosDashboard } from '@/pos/reports/posReportsApi';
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
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="overline" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h5" fontWeight={700}>
          {primary}
        </Typography>
        {secondary ? (
          <Typography variant="body2" color="text.secondary">
            {secondary}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

/**
 * Dashboard operacional do PDV — KPIs oficiais da API do dia (UTC).
 */
export function PosDashboardPage() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const { showError } = useGlobalError();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PosDashboard | null>(null);
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [storeId, setStoreId] = useState('');
  const [terminalId, setTerminalId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, terms] = await Promise.all([
        posReportsApi.dashboard({
          storeId: storeId || undefined,
          terminalId: terminalId || undefined,
        }),
        posTerminalsApi.listAvailable(),
      ]);
      setData(dash.data.data);
      setTerminals(terms.data.data ?? []);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [storeId, terminalId, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  const stores = [...new Map(terminals.map((t) => [t.storeId, t.storeName])).entries()];

  return (
    <Paper sx={{ p: { xs: 2, md: 3 } }} data-testid="pos-dashboard-page">
      <Stack spacing={2}>
        <Typography variant="h4">Dashboard PDV</Typography>
        <Typography color="text.secondary">
          Indicadores do dia (UTC) calculados pela API — sem totais locais.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Loja</InputLabel>
            <Select
              label="Loja"
              value={storeId}
              onChange={(e) => {
                setStoreId(e.target.value);
                setTerminalId('');
              }}
            >
              <MenuItem value="">Todas (se permitido)</MenuItem>
              {stores.map(([id, name]) => (
                <MenuItem key={id} value={id}>
                  {name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Terminal</InputLabel>
            <Select
              label="Terminal"
              value={terminalId}
              onChange={(e) => setTerminalId(e.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {terminals
                .filter((t) => !storeId || t.storeId === storeId)
                .map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.code}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Stack>

        {loading || !data ? (
          <InlineLoader />
        ) : (
          <>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                  title="Vendas do dia"
                  primary={formatMoney(data.salesToday.amount)}
                  secondary={`${data.salesToday.count} venda(s)`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                  title="Total recebido"
                  primary={formatMoney(data.totalReceived.amount)}
                  secondary={`${data.totalReceived.count} pagamento(s)`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard title="Ticket médio" primary={formatMoney(data.averageTicket)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                  title="Itens vendidos"
                  primary={formatQuantity(data.itemsSold)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                  title="Vendas em andamento"
                  primary={String(data.salesInProgress)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard title="Caixas abertos" primary={String(data.openCashSessions)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard title="Cancelamentos" primary={String(data.cancellations)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                  title="Diferenças de caixa"
                  primary={formatMoney(data.cashDifferences.amount)}
                  secondary={`${data.cashDifferences.count} sessão(ões)`}
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Vendas por hora
                  </Typography>
                  {data.salesByHour.length === 0 ? (
                    <Typography color="text.secondary">Sem vendas no período.</Typography>
                  ) : (
                    <BarChart
                      height={compact ? 220 : 280}
                      xAxis={[
                        {
                          scaleType: 'band',
                          data: data.salesByHour.map((h) =>
                            h.hour != null ? `${h.hour}h` : h.periodDate,
                          ),
                        },
                      ]}
                      series={[
                        {
                          data: data.salesByHour.map((h) => Number(h.totalAmount)),
                          label: 'Total',
                        },
                      ]}
                    />
                  )}
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Formas de pagamento
                  </Typography>
                  {data.paymentsByMethod.length === 0 ? (
                    <Typography color="text.secondary">Sem recebimentos.</Typography>
                  ) : (
                    <PieChart
                      height={compact ? 220 : 280}
                      series={[
                        {
                          data: data.paymentsByMethod.map((p, i) => ({
                            id: i,
                            value: Number(p.totalAmount),
                            label: p.name || p.code || '—',
                          })),
                        },
                      ]}
                    />
                  )}
                </Paper>
              </Grid>
            </Grid>
          </>
        )}
      </Stack>
    </Paper>
  );
}
