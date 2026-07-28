import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  Alert,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { purchaseSuggestionsApi } from '@/purchaseSuggestions/purchaseSuggestionsApi';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { useWarehousesQuery } from '@/warehouses/useWarehouses';
import { formatQuantity } from '@/utils/format';

export function PurchaseSuggestionsPage() {
  const { showError } = useGlobalError();
  const queryClient = useQueryClient();
  const { currentStoreId, currentOrganizationId } = useCurrentStore();
  const [simulation, setSimulation] = useState(false);
  const [warehouseId, setWarehouseId] = useState('');
  const [lastRun, setLastRun] = useState<Awaited<
    ReturnType<typeof purchaseSuggestionsApi.run>
  > | null>(null);

  const warehousesQuery = useWarehousesQuery({
    storeId: currentStoreId ?? undefined,
    page: 0,
    size: 50,
  });

  useEffect(() => {
    const first = warehousesQuery.data?.data?.[0]?.id;
    if (first && !warehouseId) setWarehouseId(first);
  }, [warehousesQuery.data, warehouseId]);

  const listQuery = useQuery({
    queryKey: ['purchase-suggestions', currentStoreId],
    queryFn: async () => {
      const res = await purchaseSuggestionsApi.list({
        storeId: currentStoreId ?? undefined,
        page: 0,
        size: 10,
      });
      return res.data;
    },
    enabled: Boolean(currentStoreId),
  });

  const runMutation = useMutation({
    mutationFn: () => {
      if (!currentOrganizationId || !currentStoreId || !warehouseId) {
        throw new Error('Selecione loja e depósito para executar a sugestão.');
      }
      return purchaseSuggestionsApi.run({
        organizationId: currentOrganizationId,
        storeId: currentStoreId,
        warehouseId,
        executionType: simulation ? 'SIMULATION' : 'FULL',
        lookbackDays: 30,
      });
    },
    onSuccess: (res) => {
      setLastRun(res);
      void queryClient.invalidateQueries({ queryKey: ['purchase-suggestions'] });
    },
  });

  useEffect(() => {
    if (listQuery.isError) showError(listQuery.error);
    if (runMutation.isError) showError(runMutation.error);
  }, [listQuery.isError, listQuery.error, runMutation.isError, runMutation.error, showError]);

  const result = lastRun?.data.data;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Sugestão de compras"
        description="Motor determinístico — revisão obrigatória antes de converter em solicitação."
        actions={
          <Stack direction="row" spacing={2} alignItems="center">
            <FormControlLabel
              control={
                <Switch checked={simulation} onChange={(e) => setSimulation(e.target.checked)} />
              }
              label="Simulação"
            />
            <Button
              variant="contained"
              startIcon={<PlayArrowIcon />}
              disabled={runMutation.isPending || !currentStoreId}
              onClick={() => runMutation.mutate()}
            >
              Executar
            </Button>
          </Stack>
        }
      />

      {!currentStoreId ? (
        <Alert severity="warning">Selecione uma loja específica (não consolidada).</Alert>
      ) : (
        <FormControl size="small" sx={{ minWidth: 280 }}>
          <InputLabel id="warehouse-label">Depósito</InputLabel>
          <Select
            labelId="warehouse-label"
            label="Depósito"
            value={warehouseId}
            onChange={(e) => setWarehouseId(e.target.value)}
          >
            {(warehousesQuery.data?.data ?? []).map((w: { id: string; name: string }) => (
              <MenuItem key={w.id} value={w.id}>
                {w.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {result ? (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" mb={1}>
            Resultado {simulation ? '(simulação)' : ''}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            {result.totalItems} itens — qty total sugerida: {formatQuantity(result.totalSuggestedQty)}
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>SKU</TableCell>
                <TableCell>Produto</TableCell>
                <TableCell align="right">Sugerido</TableCell>
                <TableCell align="right">Confiança</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.items.map((item) => (
                <TableRow key={`${item.productId}-${item.productSku}`}>
                  <TableCell>{item.productSku}</TableCell>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell align="right">{formatQuantity(item.suggestedQty)}</TableCell>
                  <TableCell align="right">{item.confidenceLevel}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : null}

      {listQuery.isLoading ? (
        <PageLoader label="Carregando histórico..." />
      ) : (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" mb={2}>
            Sugestões recentes
          </Typography>
          {(listQuery.data?.data ?? []).length === 0 ? (
            <Alert severity="info">Nenhuma sugestão salva ainda.</Alert>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Status</TableCell>
                  <TableCell>Itens</TableCell>
                  <TableCell align="right">Qty total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(listQuery.data?.data ?? []).map((s) => (
                  <TableRow key={s.id ?? s.executionId}>
                    <TableCell>{s.status}</TableCell>
                    <TableCell>{s.totalItems}</TableCell>
                    <TableCell align="right">{formatQuantity(s.totalSuggestedQty)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Paper>
      )}
    </Stack>
  );
}
