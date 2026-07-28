import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { analyticsApi } from '@/analytics/analyticsApi';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { formatDateTime } from '@/inventory/inventoryLabels';

export function AnalyticsPage() {
  const { showError } = useGlobalError();
  const queryClient = useQueryClient();
  const { currentStoreId, isConsolidated } = useCurrentStore();

  const logsQuery = useQuery({
    queryKey: ['analytics', 'refresh-log'],
    queryFn: async () => {
      const res = await analyticsApi.refreshLog();
      return res.data.data;
    },
  });

  const salesQuery = useQuery({
    queryKey: ['analytics', 'sales-daily', currentStoreId],
    queryFn: async () => {
      const res = await analyticsApi.salesDaily({
        storeId: !isConsolidated && currentStoreId ? currentStoreId : undefined,
        days: 30,
      });
      return res.data.data;
    },
  });

  const refreshMutation = useMutation({
    mutationFn: () => analyticsApi.refresh(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  useEffect(() => {
    if (logsQuery.isError) showError(logsQuery.error);
    if (salesQuery.isError) showError(salesQuery.error);
    if (refreshMutation.isError) showError(refreshMutation.error);
  }, [
    logsQuery.isError,
    logsQuery.error,
    salesQuery.isError,
    salesQuery.error,
    refreshMutation.isError,
    refreshMutation.error,
    showError,
  ]);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="BI gerencial"
        description="Camada analítica — refresh de views materializadas e leitura de fatos diários."
        actions={
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            disabled={refreshMutation.isPending}
            onClick={() => refreshMutation.mutate()}
          >
            Atualizar MVs
          </Button>
        }
      />

      {logsQuery.isLoading ? (
        <PageLoader label="Carregando logs..." />
      ) : (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" mb={2}>
            Histórico de refresh
          </Typography>
          {logsQuery.data && logsQuery.data.length === 0 ? (
            <Alert severity="info">Nenhum refresh registrado. Execute a atualização das MVs.</Alert>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Objeto</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Início</TableCell>
                  <TableCell>Linhas</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(logsQuery.data ?? []).map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.objectName}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={log.status}
                        color={log.status === 'SUCCEEDED' ? 'success' : log.status === 'FAILED' ? 'error' : 'default'}
                      />
                    </TableCell>
                    <TableCell>{formatDateTime(log.startedAt)}</TableCell>
                    <TableCell>{log.rowsAffected ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Paper>
      )}

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" mb={1}>
          Vendas diárias (BI)
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Fonte: bi_fact_sales_daily — requer refresh prévio.
        </Typography>
        {salesQuery.isLoading ? (
          <PageLoader label="Carregando vendas..." />
        ) : (
          <Typography variant="body2">
            {salesQuery.data?.length ?? 0} registros nos últimos 30 dias.
          </Typography>
        )}
      </Paper>
    </Stack>
  );
}
