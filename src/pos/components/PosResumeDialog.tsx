import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
  Chip,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  posSuspendedSalesApi,
  type SuspendedSale,
} from '@/pos/posSuspendedSalesApi';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney } from '@/utils/format';

type Props = {
  open: boolean;
  cashSessionId: string;
  storeId?: string | null;
  onClose: () => void;
  onRecovered: (saleId: string) => void;
};

type SortKey = 'suspendedAt,desc' | 'suspendedAt,asc' | 'totalAmount,desc' | 'totalAmount,asc';

/**
 * Modal de vendas suspensas — dados oficiais da API; recuperação/descarte auditados.
 */
export function PosResumeDialog({ open, cashSessionId, storeId, onClose, onRecovered }: Props) {
  const { showError, showMessage } = useGlobalError();
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [sales, setSales] = useState<SuspendedSale[]>([]);
  const [saleNumber, setSaleNumber] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('suspendedAt,desc');
  const [discardReason, setDiscardReason] = useState('');
  const [discardTarget, setDiscardTarget] = useState<SuspendedSale | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await posSuspendedSalesApi.list({
        storeId: storeId ?? undefined,
        saleNumber: saleNumber.trim() || undefined,
        customerQuery: customerQuery.trim() || undefined,
        includeExpired: false,
        size: 50,
        sort,
      });
      setSales(response.data.data ?? []);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [storeId, saleNumber, customerQuery, sort, showError]);

  useEffect(() => {
    if (open) {
      void load();
    } else {
      setSaleNumber('');
      setCustomerQuery('');
      setDiscardTarget(null);
      setDiscardReason('');
    }
  }, [open, load]);

  const resume = async (row: SuspendedSale, assume = false) => {
    setBusyId(row.id);
    try {
      await posSuspendedSalesApi.resume(row.id, {
        cashSessionId,
        expectedVersion: row.version,
        assumeOwnership: assume,
      });
      showMessage(assume ? 'Venda assumida' : 'Venda recuperada', 'success');
      onRecovered(row.id);
      onClose();
    } catch (error) {
      showError(error);
    } finally {
      setBusyId(null);
    }
  };

  const discard = async () => {
    if (!discardTarget || !discardReason.trim()) {
      showMessage('Informe o motivo do descarte', 'warning');
      return;
    }
    setBusyId(discardTarget.id);
    try {
      await posSuspendedSalesApi.discard(discardTarget.id, {
        cashSessionId,
        reason: discardReason.trim(),
        expectedVersion: discardTarget.version,
      });
      showMessage('Venda suspensa descartada', 'success');
      setDiscardTarget(null);
      setDiscardReason('');
      await load();
    } catch (error) {
      showError(error);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="pos-suspended-title">
      <DialogTitle id="pos-suspended-title">Vendas suspensas (F7)</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1} data-testid="pos-suspended-list">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              size="small"
              label="Número da venda"
              value={saleNumber}
              onChange={(e) => setSaleNumber(e.target.value)}
              inputProps={{ 'data-testid': 'pos-suspended-search-number' }}
            />
            <TextField
              size="small"
              label="Cliente"
              value={customerQuery}
              onChange={(e) => setCustomerQuery(e.target.value)}
              inputProps={{ 'data-testid': 'pos-suspended-search-customer' }}
            />
            <TextField
              select
              size="small"
              label="Ordenação"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="suspendedAt,desc">Mais recentes</MenuItem>
              <MenuItem value="suspendedAt,asc">Mais antigas</MenuItem>
              <MenuItem value="totalAmount,desc">Maior valor</MenuItem>
              <MenuItem value="totalAmount,asc">Menor valor</MenuItem>
            </TextField>
            <Button variant="outlined" onClick={() => void load()} disabled={loading}>
              Pesquisar
            </Button>
          </Stack>

          {loading ? (
            <Stack alignItems="center" py={3}>
              <CircularProgress size={28} />
            </Stack>
          ) : sales.length === 0 ? (
            <Typography color="text.secondary">Nenhuma venda suspensa encontrada na loja.</Typography>
          ) : (
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Operador</TableCell>
                  <TableCell>Terminal</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Suspensa em</TableCell>
                  <TableCell align="right">Itens</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sales.map((s) => (
                  <TableRow key={s.id} data-testid={`pos-suspended-row-${s.id}`}>
                    <TableCell>{s.saleNumber}</TableCell>
                    <TableCell>{s.operatorName || s.suspendedByName || '—'}</TableCell>
                    <TableCell>
                      {s.terminalCode || '—'}
                      {s.terminalNumber != null ? ` (#${s.terminalNumber})` : ''}
                    </TableCell>
                    <TableCell>{s.customerName || 'Sem cliente'}</TableCell>
                    <TableCell>
                      {s.suspendedAt ? new Date(s.suspendedAt).toLocaleString('pt-BR') : '—'}
                    </TableCell>
                    <TableCell align="right">{s.itemCount}</TableCell>
                    <TableCell align="right">{formatMoney(s.totalAmount)}</TableCell>
                    <TableCell>
                      {s.expired ? (
                        <Chip size="small" color="error" label="Expirada" />
                      ) : s.lockedByOther ? (
                        <Chip size="small" color="warning" label="Bloqueada" />
                      ) : (
                        <Chip size="small" color="success" label="Disponível" />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap">
                        <CanAccess
                          anyOf={[
                            PERMISSIONS.POS_SUSPENDED_SALE_RESUME,
                            PERMISSIONS.POS_SALE_SUSPEND,
                          ]}
                        >
                          <Button
                            size="small"
                            variant="contained"
                            disabled={Boolean(busyId) || s.expired}
                            onClick={() => void resume(s, false)}
                          >
                            Recuperar
                          </Button>
                        </CanAccess>
                        <CanAccess permission={PERMISSIONS.POS_SUSPENDED_SALE_RESUME_OTHER_OPERATOR}>
                          <Button
                            size="small"
                            disabled={Boolean(busyId) || s.expired}
                            onClick={() => void resume(s, true)}
                          >
                            Assumir
                          </Button>
                        </CanAccess>
                        <CanAccess permission={PERMISSIONS.POS_SUSPENDED_SALE_DISCARD}>
                          <Button
                            size="small"
                            color="error"
                            disabled={Boolean(busyId)}
                            onClick={() => setDiscardTarget(s)}
                          >
                            Descartar
                          </Button>
                        </CanAccess>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {discardTarget ? (
            <Stack spacing={1} data-testid="pos-suspended-discard">
              <Typography variant="subtitle2">
                Descartar {discardTarget.saleNumber} (auditoria obrigatória)
              </Typography>
              <TextField
                label="Motivo"
                value={discardReason}
                onChange={(e) => setDiscardReason(e.target.value)}
                fullWidth
                required
                multiline
                minRows={2}
              />
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setDiscardTarget(null)}>Cancelar</Button>
                <Button color="error" variant="contained" onClick={() => void discard()}>
                  Confirmar descarte
                </Button>
              </Stack>
            </Stack>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
}
