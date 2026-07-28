import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { posCancellationsApi, type SaleCancellation } from '@/pos/posCancellationsApi';
import { createIdempotencyKey } from '@/pos/posIdempotency';
import { salesApi } from '@/sales/salesApi';
import { PERMISSIONS } from '@/types/permissions';

type PosCancelPaidDialogProps = {
  open: boolean;
  onClose: () => void;
  onCompleted?: (cancellation: SaleCancellation) => void;
};

/**
 * Cancelamento de venda concluída — solicitação/autorização/execução só via API.
 * Totais, estoque e estornos permanecem na API.
 */
export function PosCancelPaidDialog({ open, onClose, onCompleted }: PosCancelPaidDialogProps) {
  const { hasPermission, hasAnyPermission } = useAuth();
  const { showError, showMessage } = useGlobalError();
  const [saleNumber, setSaleNumber] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastResult, setLastResult] = useState<SaleCancellation | null>(null);
  const requestKeyRef = useRef<string | null>(null);
  const authorizeKeyRef = useRef<string | null>(null);
  const executeKeyRef = useRef<string | null>(null);

  const canRequest = hasAnyPermission([
    PERMISSIONS.POS_CANCEL_COMPLETED_SALE,
    PERMISSIONS.POS_CANCEL_AUTHORIZE,
    PERMISSIONS.POS_SALE_CANCEL,
  ]);
  const canAuthorize = hasPermission(PERMISSIONS.POS_CANCEL_AUTHORIZE);
  const canExecute = hasAnyPermission([
    PERMISSIONS.POS_CANCEL_COMPLETED_SALE,
    PERMISSIONS.POS_SALE_CANCEL,
  ]);

  const reset = () => {
    setSaleNumber('');
    setReason('');
    setLastResult(null);
    requestKeyRef.current = null;
    authorizeKeyRef.current = null;
    executeKeyRef.current = null;
  };

  const handleClose = () => {
    if (busy) return;
    reset();
    onClose();
  };

  const submit = async () => {
    if (!canRequest) {
      showMessage('Sem permissão para solicitar cancelamento', 'warning');
      return;
    }
    const number = saleNumber.trim();
    const motive = reason.trim();
    if (!number || !motive) {
      showMessage('Informe número da venda e motivo', 'warning');
      return;
    }

    setBusy(true);
    try {
      const listed = await salesApi.list({ saleNumber: number, size: 5 });
      const content = listed.data.data ?? [];
      const match =
        content.find((s) => s.saleNumber?.toLowerCase() === number.toLowerCase()) ?? content[0];
      if (!match) {
        showMessage('Venda não encontrada', 'warning');
        return;
      }
      if (match.status === 'CANCELLED') {
        showMessage('Venda já está cancelada', 'warning');
        return;
      }
      if (match.status === 'DRAFT' || match.status === 'SUSPENDED') {
        showMessage('Use Cancelar no rascunho/suspensa; este fluxo é para vendas concluídas', 'info');
        return;
      }

      if (!requestKeyRef.current) {
        requestKeyRef.current = createIdempotencyKey('cancel-request');
      }
      let cancellation = (
        await posCancellationsApi.request(
          { saleId: match.id, reason: motive },
          requestKeyRef.current,
        )
      ).data.data;

      if (cancellation.status === 'REQUESTED' && canAuthorize) {
        if (!authorizeKeyRef.current) {
          authorizeKeyRef.current = createIdempotencyKey('cancel-auth');
        }
        cancellation = (
          await posCancellationsApi.authorize(
            cancellation.id,
            'autorizado no PDV',
            authorizeKeyRef.current,
          )
        ).data.data;
      }

      if (
        (cancellation.status === 'AUTHORIZED' || cancellation.status === 'PARTIALLY_FAILED') &&
        canExecute
      ) {
        if (!executeKeyRef.current) {
          executeKeyRef.current = createIdempotencyKey('cancel-exec');
        }
        cancellation = (await posCancellationsApi.execute(cancellation.id, executeKeyRef.current))
          .data.data;
      }

      setLastResult(cancellation);
      if (cancellation.status === 'COMPLETED') {
        showMessage('Cancelamento concluído pela API (estoque/estornos oficiais)', 'success');
        onCompleted?.(cancellation);
      } else if (cancellation.status === 'REQUESTED') {
        showMessage('Solicitação registrada — aguardando autorização', 'info');
      } else if (cancellation.status === 'PARTIALLY_FAILED') {
        showMessage('Cancelamento parcial — reprocessar estornos na API', 'warning');
      } else {
        showMessage(`Status do cancelamento: ${cancellation.status}`, 'info');
      }
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Cancelar venda concluída</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Informe o número da venda. Autorização, estoque e estornos são decididos somente pela API.
          </Typography>
          <TextField
            label="Número da venda"
            value={saleNumber}
            onChange={(e) => setSaleNumber(e.target.value)}
            disabled={busy}
            autoFocus
            fullWidth
          />
          <TextField
            label="Motivo (obrigatório)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={busy}
            fullWidth
            multiline
            minRows={2}
          />
          {lastResult ? (
            <Alert severity={lastResult.status === 'COMPLETED' ? 'success' : 'info'}>
              {lastResult.saleNumber}: {lastResult.status}
              {lastResult.failureDetail ? ` — ${lastResult.failureDetail}` : ''}
            </Alert>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={busy}>
          Fechar
        </Button>
        <Button variant="contained" color="error" onClick={() => void submit()} disabled={busy || !canRequest}>
          {busy ? <CircularProgress size={22} /> : 'Solicitar / executar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
