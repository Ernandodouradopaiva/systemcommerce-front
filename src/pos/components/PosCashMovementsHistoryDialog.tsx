import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PosReceiptPreviewDialog } from '@/pos/components/PosReceiptPreviewDialog';
import { cashMovementsApi } from '@/pos/cashMovementsApi';
import { CASH_MOVEMENT_TYPE_LABEL } from '@/pos/posLabels';
import { posReceiptsApi, type PosReceipt } from '@/pos/posReceiptsApi';
import type { CashMovement, CashPhysicalBalance } from '@/pos/types';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney } from '@/utils/format';

type Props = {
  open: boolean;
  cashSessionId: string;
  onClose: () => void;
};

function movementSituation(m: CashMovement): string {
  if (m.reversesMovementId) return 'Estorno de movimento';
  if (m.type === 'WITHDRAWAL' || m.type === 'SUPPLY') return 'Registrado';
  return CASH_MOVEMENT_TYPE_LABEL[m.type] ?? m.type;
}

/**
 * Histórico e saldo esperado — apenas dados oficiais da API.
 */
export function PosCashMovementsHistoryDialog({ open, cashSessionId, onClose }: Props) {
  const { showError, showMessage } = useGlobalError();
  const [loading, setLoading] = useState(false);
  const [movements, setMovements] = useState<CashMovement[]>([]);
  const [balance, setBalance] = useState<CashPhysicalBalance | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<PosReceipt | null>(null);
  const [reprintMode, setReprintMode] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, balanceRes] = await Promise.all([
        cashMovementsApi.list(cashSessionId, 0, 100),
        cashMovementsApi.physicalBalance(cashSessionId),
      ]);
      setMovements(listRes.data.data ?? []);
      setBalance(balanceRes.data.data);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [cashSessionId, showError]);

  useEffect(() => {
    if (open && cashSessionId) {
      void load();
    }
  }, [open, cashSessionId, load]);

  const openMovementReceipt = async (movement: CashMovement, asReprint: boolean) => {
    try {
      let type: 'CASH_SUPPLY' | 'CASH_WITHDRAWAL' | 'OPENING' = 'CASH_SUPPLY';
      if (movement.type === 'WITHDRAWAL') type = 'CASH_WITHDRAWAL';
      else if (movement.type === 'OPENING') type = 'OPENING';
      else if (movement.type === 'SUPPLY') type = 'CASH_SUPPLY';
      else {
        showMessage('Tipo sem modelo de comprovante dedicado', 'info');
        return;
      }
      const receipt = (
        await posReceiptsApi.get({
          type,
          cashMovementId: type === 'OPENING' ? undefined : movement.id,
          cashSessionId: type === 'OPENING' ? cashSessionId : undefined,
        })
      ).data.data;
      setReprintMode(asReprint);
      setReceiptPreview(receipt);
    } catch (error) {
      showError(error);
    }
  };

  const reverse = async (movement: CashMovement) => {
    try {
      await cashMovementsApi.reverse(movement.id, 'Estorno no PDV');
      showMessage('Movimento estornado pela API', 'success');
      await load();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <>
    <Dialog open={open && !receiptPreview} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="cash-hist-title">
      <DialogTitle id="cash-hist-title">Movimentações de caixa</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1} data-testid="pos-cash-history">
          {balance ? (
            <Alert severity="info" data-testid="pos-cash-history-balance">
              Saldo físico esperado (API): {formatMoney(balance.expectedPhysicalCash)}
              {' · '}
              Abertura {formatMoney(balance.opening)} · Suprimentos {formatMoney(balance.supplies)} ·
              Sangrias {formatMoney(balance.withdrawals)}
            </Alert>
          ) : null}

          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Data</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell align="right">Valor</TableCell>
                <TableCell>Motivo</TableCell>
                <TableCell>Operador</TableCell>
                <TableCell>Autorizador</TableCell>
                <TableCell>Situação</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {movements.map((m) => (
                <TableRow key={m.id} data-testid={`pos-cash-row-${m.id}`}>
                  <TableCell>
                    {m.occurredAt ? new Date(m.occurredAt).toLocaleString('pt-BR') : '—'}
                  </TableCell>
                  <TableCell>{CASH_MOVEMENT_TYPE_LABEL[m.type] ?? m.type}</TableCell>
                  <TableCell align="right">{formatMoney(m.amount)}</TableCell>
                  <TableCell>
                    {m.reasonDescription || m.reasonCode || m.reason || '—'}
                  </TableCell>
                  <TableCell>{m.executedByName || '—'}</TableCell>
                  <TableCell>{m.authorizedByName || '—'}</TableCell>
                  <TableCell>{movementSituation(m)}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Button size="small" onClick={() => void openMovementReceipt(m, false)}>
                        Imprimir
                      </Button>
                      <CanAccess permission={PERMISSIONS.POS_RECEIPT_REPRINT}>
                        <Button size="small" onClick={() => void openMovementReceipt(m, true)}>
                          2ª via
                        </Button>
                      </CanAccess>
                      {(m.type === 'SUPPLY' || m.type === 'WITHDRAWAL') && !m.reversesMovementId ? (
                        <CanAccess permission={PERMISSIONS.POS_CASH_MOVEMENT_REVERSE}>
                          <Button
                            size="small"
                            color="warning"
                            disabled={loading}
                            onClick={() => void reverse(m)}
                          >
                            Estornar
                          </Button>
                        </CanAccess>
                      ) : null}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && movements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Typography color="text.secondary">Nenhuma movimentação nesta sessão.</Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => void load()} disabled={loading}>
          Atualizar
        </Button>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
    <PosReceiptPreviewDialog
      open={Boolean(receiptPreview)}
      receipt={receiptPreview}
      reprintMode={reprintMode}
      onClose={() => {
        setReceiptPreview(null);
        setReprintMode(false);
      }}
    />
    </>
  );
}
