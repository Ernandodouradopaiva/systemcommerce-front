import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { createIdempotencyKey } from '@/pos/posIdempotency';
import { PosReceiptPreviewDialog } from '@/pos/components/PosReceiptPreviewDialog';
import { cashMovementsApi } from '@/pos/cashMovementsApi';
import { posReceiptsApi, type PosReceipt } from '@/pos/posReceiptsApi';
import type { CashMovementReason, CashPhysicalBalance } from '@/pos/types';
import { PERMISSIONS } from '@/types/permissions';
import { usersApi } from '@/users/usersApi';
import type { User } from '@/users/types';
import { ApiClientError } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

type Props = {
  open: boolean;
  kind: 'supply' | 'withdrawal';
  cashSessionId: string;
  onClose: () => void;
  onDone: () => void;
};

function parseMoney(raw: string): number | null {
  const n = Number(String(raw).trim().replace(/\./g, '').replace(',', '.'));
  if (Number.isNaN(n) || n <= 0) return null;
  return n;
}

function needsAuthorizationError(error: unknown): boolean {
  if (!(error instanceof ApiClientError)) return false;
  const msg = (error.message || '').toLowerCase();
  return (
    msg.includes('autoriz') ||
    msg.includes('pos_authorize_high_withdrawal') ||
    msg.includes('limite')
  );
}

/**
 * Sangria/suprimento — saldo e autorização validados só na API.
 */
export function PosCashMovementDialog({ open, kind, cashSessionId, onClose, onDone }: Props) {
  const { showError, showMessage } = useGlobalError();
  const { hasPermission } = useAuth();
  const busyRef = useRef(false);

  const [reasons, setReasons] = useState<CashMovementReason[]>([]);
  const [reasonId, setReasonId] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [balance, setBalance] = useState<CashPhysicalBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [authorizedById, setAuthorizedById] = useState('');
  const [authorizers, setAuthorizers] = useState<User[]>([]);
  const [receiptPreview, setReceiptPreview] = useState<PosReceipt | null>(null);

  const canSelfAuthorize = hasPermission(PERMISSIONS.POS_AUTHORIZE_HIGH_WITHDRAWAL);

  useEffect(() => {
    if (!open || !cashSessionId) return;
    let cancelled = false;
    void (async () => {
      try {
        const appliesTo = kind === 'supply' ? 'SUPPLY' : 'WITHDRAWAL';
        const reasonsRes = await cashMovementsApi.reasons(appliesTo);
        if (cancelled) return;
        const list = reasonsRes.data.data ?? [];
        setReasons(list);
        setReasonId(list[0]?.id ?? '');
        setAmount('');
        setNotes('');
        setNeedsAuth(false);
        setAuthorizedById('');
        setIdempotencyKey(null);
        try {
          const balanceRes = await cashMovementsApi.physicalBalance(cashSessionId);
          if (!cancelled) setBalance(balanceRes.data.data);
        } catch {
          if (!cancelled) setBalance(null);
        }
      } catch (error) {
        if (!cancelled) showError(error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, kind, cashSessionId, showError]);

  useEffect(() => {
    if (!open || kind !== 'withdrawal' || !needsAuth) return;
    if (!hasPermission(PERMISSIONS.USER_READ)) return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await usersApi.list({ size: 50 });
        if (!cancelled) setAuthorizers(response.data.data ?? []);
      } catch {
        /* UUID manual */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, kind, needsAuth, hasPermission]);

  const submit = async () => {
    if (busyRef.current) {
      showMessage('Aguarde a operação anterior', 'info');
      return;
    }
    const amountNum = parseMoney(amount);
    if (!reasonId || amountNum === null) {
      showMessage('Informe motivo e valor válidos', 'warning');
      return;
    }
    if (kind === 'withdrawal' && needsAuth && !canSelfAuthorize && !authorizedById.trim()) {
      showMessage('Selecione o autorizador exigido pela API', 'warning');
      return;
    }

    const key = idempotencyKey ?? createIdempotencyKey(kind);
    setIdempotencyKey(key);

    busyRef.current = true;
    setLoading(true);
    try {
      let movement;
      if (kind === 'supply') {
        const response = await cashMovementsApi.supply(
          {
            cashSessionId,
            amount: amountNum,
            reasonId,
            notes: notes.trim() || null,
            description: notes.trim() || null,
          },
          key,
        );
        movement = response.data.data;
        showMessage('Suprimento registrado pela API', 'success');
      } else {
        const response = await cashMovementsApi.withdrawal(
          {
            cashSessionId,
            amount: amountNum,
            reasonId,
            notes: notes.trim() || null,
            description: notes.trim() || null,
            authorizedById: authorizedById.trim() || null,
          },
          key,
        );
        movement = response.data.data;
        showMessage('Sangria registrada pela API', 'success');
      }

      let balanceAfter: CashPhysicalBalance | null = null;
      try {
        balanceAfter = (await cashMovementsApi.physicalBalance(cashSessionId)).data.data;
      } catch {
        /* ok */
      }
      void balanceAfter;
      try {
        const receipt = (
          await posReceiptsApi.get({
            type: kind === 'supply' ? 'CASH_SUPPLY' : 'CASH_WITHDRAWAL',
            cashMovementId: movement.id,
          })
        ).data.data;
        setReceiptPreview(receipt);
      } catch {
        onDone();
        onClose();
      }
    } catch (error) {
      showError(error);
      if (kind === 'withdrawal' && needsAuthorizationError(error)) {
        setNeedsAuth(true);
        showMessage('A API exige autorização para esta sangria', 'warning');
      }
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  return (
    <>
    <Dialog
      open={open && !receiptPreview}
      onClose={loading ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="cash-movement-title"
    >
      <DialogTitle id="cash-movement-title">
        {kind === 'supply' ? 'Suprimento (F9)' : 'Sangria (F8)'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1} data-testid={`pos-cash-${kind}-dialog`}>
          {balance ? (
            <Alert severity="info" data-testid="pos-cash-expected-balance">
              Saldo físico esperado (API): {formatMoney(balance.expectedPhysicalCash)}
            </Alert>
          ) : null}

          <TextField
            select
            label="Motivo"
            value={reasonId}
            onChange={(e) => setReasonId(e.target.value)}
            fullWidth
            required
          >
            {reasons.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                {r.code} — {r.description}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Valor"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            fullWidth
            autoFocus
            required
            inputProps={{ inputMode: 'decimal', 'data-testid': 'pos-cash-amount' }}
          />
          <TextField
            label="Observação"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            inputProps={{ 'data-testid': 'pos-cash-notes' }}
          />

          {kind === 'withdrawal' && needsAuth && !canSelfAuthorize ? (
            <Stack spacing={1}>
              <Alert severity="warning">
                Autorização exigida pela API. Informe o autorizador (limites não são decididos no
                navegador).
              </Alert>
              {authorizers.length > 0 ? (
                <TextField
                  select
                  label="Autorizador"
                  value={authorizedById}
                  onChange={(e) => setAuthorizedById(e.target.value)}
                  fullWidth
                  required
                  inputProps={{ 'data-testid': 'pos-cash-authorizer' }}
                >
                  {authorizers.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {u.name} ({u.login})
                    </MenuItem>
                  ))}
                </TextField>
              ) : (
                <TextField
                  label="ID do autorizador (UUID)"
                  value={authorizedById}
                  onChange={(e) => setAuthorizedById(e.target.value)}
                  fullWidth
                  required
                  inputProps={{ 'data-testid': 'pos-cash-authorizer' }}
                />
              )}
            </Stack>
          ) : null}

          {kind === 'withdrawal' && canSelfAuthorize ? (
            <Typography variant="caption" color="text.secondary">
              Seu usuário possui POS_AUTHORIZE_HIGH_WITHDRAWAL — a API pode autorizar na própria
              operação.
            </Typography>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={loading}
          onClick={() => void submit()}
          data-testid="pos-cash-confirm"
        >
          {loading ? 'Enviando…' : 'Confirmar na API'}
        </Button>
      </DialogActions>
    </Dialog>
    <PosReceiptPreviewDialog
      open={Boolean(receiptPreview)}
      receipt={receiptPreview}
      onClose={() => {
        setReceiptPreview(null);
        onDone();
        onClose();
      }}
    />
    </>
  );
}
