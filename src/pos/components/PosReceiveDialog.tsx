import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { createIdempotencyKey } from '@/pos/posIdempotency';
import type { PosPendingCommand } from '@/pos/posDraftStorage';
import { PAYMENT_METHOD_LABEL } from '@/pos/posLabels';
import { posCheckoutApi, type PosPaymentAddPayload, type PosPaymentMethod } from '@/pos/posCheckoutApi';
import { PosReceiptPreviewDialog } from '@/pos/components/PosReceiptPreviewDialog';
import type { PosReceipt } from '@/pos/posReceiptsApi';
import type {
  PosPayment,
  PosSale,
  SaleChange,
  SalePaymentBalance,
} from '@/pos/types';
import { ApiClientError } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

type Props = {
  open: boolean;
  sale: PosSale;
  online?: boolean;
  onClose: () => void;
  onPaid: (sale: PosSale) => void;
  onNetworkFailure?: (error: unknown) => boolean;
  trackPending?: (cmd: PosPendingCommand) => void;
  confirmPending?: (key: string) => void;
  failPending?: (key: string) => void;
};

type AttemptLog = {
  id: string;
  at: string;
  method: string;
  amount: number;
  outcome: 'success' | 'refused' | 'error';
  message: string;
};

const RECEIVE_METHODS: PosPaymentMethod[] = [
  'CASH',
  'PIX',
  'DEBIT_CARD',
  'CREDIT_CARD',
  'TRANSFER',
  'VOUCHER',
  'OTHER',
];

const QUICK_CASH = [5, 10, 20, 50, 100, 200];

function parseMoney(raw: string): number | null {
  const n = Number(String(raw).trim().replace(/\./g, '').replace(',', '.'));
  if (Number.isNaN(n) || n < 0) return null;
  return n;
}

function formatInput(value: number): string {
  return String(value).replace('.', ',');
}

/**
 * Recebimento PDV — saldo/troco/conclusão somente pela API.
 * Não armazena dados sensíveis de cartão (PAN/CVV).
 */
export function PosReceiveDialog({
  open,
  sale,
  online = true,
  onClose,
  onPaid,
  onNetworkFailure,
  trackPending,
  confirmPending,
  failPending,
}: Props) {
  const { showError, showMessage } = useGlobalError();
  const [lastAddKey, setLastAddKey] = useState<string | null>(null);
  const busyRef = useRef(false);

  const [balance, setBalance] = useState<SalePaymentBalance | null>(null);
  const [payments, setPayments] = useState<PosPayment[]>([]);
  const [change, setChange] = useState<SaleChange | null>(null);
  const [finalizeInfo, setFinalizeInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState<AttemptLog[]>([]);

  const [method, setMethod] = useState<PosPaymentMethod>('CASH');
  const [amount, setAmount] = useState('');
  const [tendered, setTendered] = useState('');
  const [installments, setInstallments] = useState('1');
  const [cardBrand, setCardBrand] = useState('');
  const [nsu, setNsu] = useState('');
  const [authorizationCode, setAuthorizationCode] = useState('');
  const [externalReference, setExternalReference] = useState('');
  const [confirmImmediately, setConfirmImmediately] = useState(true);
  const [receiptPreview, setReceiptPreview] = useState<PosReceipt | null>(null);

  const pushAttempt = useCallback((entry: Omit<AttemptLog, 'id' | 'at'>) => {
    setAttempts((prev) => [
      {
        id: createIdempotencyKey('att'),
        at: new Date().toLocaleTimeString('pt-BR'),
        ...entry,
      },
      ...prev,
    ].slice(0, 20));
  }, []);

  const refresh = useCallback(async () => {
    const [balanceRes, paymentsRes, statusRes] = await Promise.all([
      posCheckoutApi.balance(sale.id),
      posCheckoutApi.listPayments(sale.id),
      posCheckoutApi.finalizeStatus(sale.id),
    ]);
    const bal = balanceRes.data.data;
    setBalance(bal);
    setPayments(paymentsRes.data.data ?? []);
    setFinalizeInfo(statusRes.data.data.message ?? null);
    return { balance: bal, status: statusRes.data.data };
  }, [sale.id]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const { balance: bal } = await refresh();
        if (!cancelled) {
          setChange(null);
          setAttempts([]);
          setLastAddKey(null);
          setMethod('CASH');
          setInstallments('1');
          setCardBrand('');
          setNsu('');
          setAuthorizationCode('');
          setExternalReference('');
          setConfirmImmediately(true);
          setAmount(formatInput(Number(bal.balanceDue)));
          setTendered(formatInput(Number(bal.balanceDue)));
        }
      } catch (error) {
        if (!cancelled) showError(error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, refresh, showError]);

  const refreshChange = async (tenderedValue: string) => {
    const n = parseMoney(tenderedValue);
    if (n === null || method !== 'CASH') {
      setChange(null);
      return;
    }
    try {
      const response = await posCheckoutApi.change(sale.id, n);
      setChange(response.data.data);
    } catch {
      setChange(null);
    }
  };

  const withBusy = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    if (busyRef.current) {
      showMessage('Aguarde a operação anterior', 'info');
      return undefined;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      return await fn();
    } catch (error) {
      showError(error);
      return undefined;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const applyQuickCash = (value: number) => {
    setTendered(formatInput(value));
    void refreshChange(formatInput(value));
    if (balance) {
      setAmount(formatInput(Number(balance.balanceDue)));
    }
  };

  const addPayment = async (reuseKey = false) => {
    if (!online) {
      showMessage(
        'Sem conexão — pagamento não pode ser considerado aprovado localmente. Aguarde a API.',
        'error',
      );
      return;
    }
    const amountNum = parseMoney(amount);
    if (amountNum === null || amountNum <= 0) {
      showMessage('Informe um valor válido', 'warning');
      return;
    }
    const tenderedNum = parseMoney(tendered);
    const installmentsNum = Number(installments) || 1;

    const payload: PosPaymentAddPayload = {
      method,
      amount: amountNum,
      confirmImmediately,
    };

    if (method === 'CASH') {
      if (tenderedNum === null) {
        showMessage('Informe o valor recebido', 'warning');
        return;
      }
      payload.tenderedAmount = tenderedNum;
    }

    if (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') {
      payload.installments = method === 'CREDIT_CARD' ? Math.max(1, installmentsNum) : 1;
      payload.cardBrand = cardBrand.trim() || null;
      payload.nsu = nsu.trim() || null;
      payload.authorizationCode = authorizationCode.trim() || null;
    }

    if (method === 'PIX') {
      payload.externalReference = externalReference.trim() || null;
    }

    const key =
      reuseKey && lastAddKey ? lastAddKey : createIdempotencyKey(`pay-${method}`);
    setLastAddKey(key);
    trackPending?.({
      idempotencyKey: key,
      type: 'PAYMENT',
      createdAt: new Date().toISOString(),
      status: 'PENDING',
      meta: { amount: amountNum, method },
    });

    await withBusy(async () => {
      try {
        const created = await posCheckoutApi.addPayment(sale.id, payload, key);
        const payment = created.data.data;
        confirmPending?.(key);
        pushAttempt({
          method,
          amount: amountNum,
          outcome: payment.status === 'CANCELLED' ? 'refused' : 'success',
          message: `Pagamento ${payment.status} (oficial API)`,
        });
        if (payment.status === 'CANCELLED') {
          showMessage('Pagamento recusado pela API', 'warning');
        } else if (payment.status === 'CONFIRMED') {
          showMessage('Pagamento confirmado pela API', 'success');
          setLastAddKey(null);
        } else {
          showMessage('Pagamento registrado (pendente na API) — não trate como aprovado localmente', 'info');
        }
        const { balance: bal } = await refresh();
        setAmount(formatInput(Number(bal.balanceDue)));
        if (method === 'CASH') {
          setTendered(formatInput(Number(bal.balanceDue)));
        }
        setChange(null);
      } catch (error) {
        failPending?.(key);
        if (onNetworkFailure?.(error)) {
          pushAttempt({
            method,
            amount: amountNum,
            outcome: 'error',
            message: 'Falha de rede — use "Repetir última chave" após reconectar',
          });
          showMessage(
            'Conexão perdida durante o pagamento. Ao voltar, use a mesma Idempotency-Key ou consulte o status na API.',
            'warning',
          );
          return;
        }
        const msg =
          error instanceof ApiClientError ? error.message : 'Falha ao registrar pagamento';
        pushAttempt({ method, amount: amountNum, outcome: 'error', message: msg });
        throw error;
      }
    });
  };

  const removePayment = (paymentId: string) => {
    void withBusy(async () => {
      await posCheckoutApi.removePayment(sale.id, paymentId);
      showMessage('Pagamento pendente removido', 'success');
      await refresh();
    });
  };

  const confirmPayment = (paymentId: string) => {
    void withBusy(async () => {
      await posCheckoutApi.confirmPayment(sale.id, paymentId);
      showMessage('Pagamento confirmado pela API', 'success');
      await refresh();
    });
  };

  const refusePayment = (paymentId: string) => {
    void withBusy(async () => {
      await posCheckoutApi.refusePayment(sale.id, paymentId, 'Recusado no PDV');
      pushAttempt({
        method: '—',
        amount: 0,
        outcome: 'refused',
        message: `Pagamento ${paymentId.slice(0, 8)} recusado`,
      });
      showMessage('Pagamento recusado', 'warning');
      await refresh();
    });
  };

  const finalizeSale = async () => {
    if (!online) {
      showMessage('Sem conexão — finalização exige confirmação da API.', 'error');
      return;
    }
    await withBusy(async () => {
      const status = await posCheckoutApi.finalizeStatus(sale.id);
      if (!status.data.data.readyToFinalize) {
        showMessage(
          status.data.data.message || 'Ainda há saldo pendente — não é possível finalizar',
          'warning',
        );
        await refresh();
        return;
      }
      if (Number(status.data.data.balanceDue) > 0) {
        showMessage('Saldo pendente na API — finalize bloqueado', 'warning');
        return;
      }
      const key = createIdempotencyKey('finalize');
      trackPending?.({
        idempotencyKey: key,
        type: 'FINALIZE',
        createdAt: new Date().toISOString(),
        status: 'PENDING',
      });
      try {
        const fin = await posCheckoutApi.finalize(sale.id, key);
        confirmPending?.(key);
        showMessage('Venda finalizada (confirmada pela API)', 'success');
        onPaid(fin.data.data.sale);
        if (fin.data.data.printData) {
          setReceiptPreview(fin.data.data.printData);
        } else {
          onClose();
        }
      } catch (error) {
        failPending?.(key);
        if (onNetworkFailure?.(error)) {
          showMessage(
            'Resposta de finalização perdida. Ao reconectar, consulte a operação pela Idempotency-Key antes de reenviar.',
            'warning',
          );
          return;
        }
        throw error;
      }
    });
  };

  const balanceDue = balance ? Number(balance.balanceDue) : null;
  const canFinalize = online && balanceDue !== null && balanceDue <= 0;

  return (
    <>
    <Dialog
      open={open && !receiptPreview}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="md"
      fullScreen={false}
      aria-labelledby="pos-receive-title"
    >
      <DialogTitle id="pos-receive-title">Recebimento (F10)</DialogTitle>
      <DialogContent>
        {!online ? (
          <Alert severity="error" sx={{ mb: 2 }} data-testid="pos-receive-offline">
            Sem conexão: pagamentos e finalização estão bloqueados. Não considere pagamento aprovado
            localmente. Ao reconectar, use &quot;Repetir última chave&quot; ou consulte o status na API.
          </Alert>
        ) : null}
        <Stack spacing={2} mt={0.5} data-testid="pos-receive-dialog">
          <Alert severity="info" data-testid="pos-receive-totals">
            Total oficial: {formatMoney(balance?.saleTotal ?? sale.totalAmount)}
            {' · '}
            Pago confirmado: {formatMoney(balance?.confirmedPaid ?? 0)}
            {' · '}
            Saldo restante (API): {formatMoney(balance?.balanceDue ?? sale.totalAmount)}
          </Alert>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
            <Box flex={1} minWidth={0}>
              <Typography variant="subtitle2" gutterBottom>
                Pagamentos da venda
              </Typography>
              {payments.length === 0 ? (
                <Typography color="text.secondary" variant="body2">
                  Nenhum pagamento registrado.
                </Typography>
              ) : (
                <List dense sx={{ bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  {payments.map((p) => (
                    <ListItem
                      key={p.id}
                      secondaryAction={
                        <Stack direction="row" spacing={0.5}>
                          {p.status === 'PENDING' ? (
                            <>
                              <Button size="small" disabled={busy} onClick={() => confirmPayment(p.id)}>
                                Confirmar
                              </Button>
                              <Button
                                size="small"
                                color="warning"
                                disabled={busy}
                                onClick={() => refusePayment(p.id)}
                              >
                                Recusar
                              </Button>
                              <IconButton
                                edge="end"
                                aria-label="Remover pendente"
                                disabled={busy}
                                onClick={() => removePayment(p.id)}
                              >
                                <DeleteOutlineIcon />
                              </IconButton>
                            </>
                          ) : null}
                        </Stack>
                      }
                    >
                      <ListItemText
                        primary={`${PAYMENT_METHOD_LABEL[p.method] ?? p.method} · ${formatMoney(p.appliedAmount ?? p.amount)}`}
                        secondary={
                          <Box component="span" sx={{ display: 'inline-flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                            <Chip size="small" label={p.status} component="span" />
                            {p.changeAmount != null && Number(p.changeAmount) > 0
                              ? `Troco API: ${formatMoney(p.changeAmount)}`
                              : null}
                            {p.installments ? ` · ${p.installments}x` : null}
                            {p.externalReference ? ` · Ref. ${p.externalReference}` : null}
                            {p.cardBrand ? ` · ${p.cardBrand}` : null}
                            {p.nsu ? ` · NSU ${p.nsu}` : null}
                          </Box>
                        }
                        secondaryTypographyProps={{ component: 'div' }}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>

            <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />

            <Stack spacing={1.5} flex={1} minWidth={0}>
              <Typography variant="subtitle2">Novo pagamento</Typography>
              <TextField
                select
                label="Forma"
                value={method}
                onChange={(e) => {
                  setMethod(e.target.value as PosPaymentMethod);
                  setChange(null);
                }}
                fullWidth
                size="small"
              >
                {RECEIVE_METHODS.map((m) => (
                  <MenuItem key={m} value={m}>
                    {PAYMENT_METHOD_LABEL[m] ?? m}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Valor a aplicar"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                fullWidth
                size="small"
                inputProps={{ inputMode: 'decimal', 'data-testid': 'pos-receive-amount' }}
              />

              {method === 'CASH' ? (
                <>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {QUICK_CASH.map((v) => (
                      <Button
                        key={v}
                        size="small"
                        variant="outlined"
                        onClick={() => applyQuickCash(v)}
                        disabled={busy}
                      >
                        R$ {v}
                      </Button>
                    ))}
                    {balance ? (
                      <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        onClick={() => applyQuickCash(Number(balance.balanceDue))}
                        disabled={busy}
                      >
                        Exato
                      </Button>
                    ) : null}
                  </Stack>
                  <TextField
                    label="Valor recebido"
                    value={tendered}
                    onChange={(e) => {
                      setTendered(e.target.value);
                      void refreshChange(e.target.value);
                    }}
                    fullWidth
                    size="small"
                    inputProps={{ inputMode: 'decimal', 'data-testid': 'pos-receive-tendered' }}
                  />
                  {change ? (
                    <Typography fontWeight={700} data-testid="pos-receive-change">
                      Troco oficial (API): {formatMoney(change.changeAmount)}
                    </Typography>
                  ) : null}
                </>
              ) : null}

              {method === 'CREDIT_CARD' || method === 'DEBIT_CARD' ? (
                <>
                  {method === 'CREDIT_CARD' ? (
                    <TextField
                      label="Parcelas"
                      value={installments}
                      onChange={(e) => setInstallments(e.target.value)}
                      fullWidth
                      size="small"
                      inputProps={{ inputMode: 'numeric', min: 1 }}
                    />
                  ) : null}
                  <TextField
                    label="Bandeira (opcional)"
                    value={cardBrand}
                    onChange={(e) => setCardBrand(e.target.value)}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="NSU (opcional)"
                    value={nsu}
                    onChange={(e) => setNsu(e.target.value)}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Autorização (opcional)"
                    value={authorizationCode}
                    onChange={(e) => setAuthorizationCode(e.target.value)}
                    fullWidth
                    size="small"
                  />
                </>
              ) : null}

              {method === 'PIX' ? (
                <TextField
                  label="Referência / comprovante PIX"
                  value={externalReference}
                  onChange={(e) => setExternalReference(e.target.value)}
                  fullWidth
                  size="small"
                  helperText="Integração manual inicial — QR Code dinâmico em etapa futura"
                />
              ) : null}

              <TextField
                select
                label="Confirmar imediatamente"
                value={confirmImmediately ? 'yes' : 'no'}
                onChange={(e) => setConfirmImmediately(e.target.value === 'yes')}
                fullWidth
                size="small"
              >
                <MenuItem value="yes">Sim (API confirma)</MenuItem>
                <MenuItem value="no">Não (fica pendente)</MenuItem>
              </TextField>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Button
                  variant="contained"
                  disabled={busy || !online}
                  onClick={() => void addPayment(false)}
                  data-testid="pos-receive-add"
                >
                  {busy ? 'Aguarde…' : 'Adicionar pagamento'}
                </Button>
                {lastAddKey ? (
                  <Button
                    variant="outlined"
                    disabled={busy}
                    onClick={() => void addPayment(true)}
                  >
                    Nova tentativa (mesma chave)
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </Stack>

          {attempts.length > 0 ? (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Histórico de tentativas (sessão)
              </Typography>
              <List dense>
                {attempts.map((a) => (
                  <ListItem key={a.id}>
                    <ListItemText
                      primary={`${a.at} · ${PAYMENT_METHOD_LABEL[a.method] ?? a.method} · ${formatMoney(a.amount)}`}
                      secondary={`${a.outcome}: ${a.message}`}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          ) : null}

          {finalizeInfo ? (
            <Typography variant="caption" color="text.secondary">
              Status finalize (API): {finalizeInfo}
            </Typography>
          ) : null}

          <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
            <Button onClick={onClose} disabled={busy}>
              Fechar
            </Button>
            <Button
              variant="contained"
              color="secondary"
              disabled={busy || !canFinalize}
              onClick={() => void finalizeSale()}
              data-testid="pos-receive-finalize"
            >
              Finalizar venda
            </Button>
          </Stack>
          {!canFinalize ? (
            <Alert severity="warning">
              Finalização bloqueada enquanto houver saldo pendente na API.
            </Alert>
          ) : null}
        </Stack>
      </DialogContent>
    </Dialog>
    <PosReceiptPreviewDialog
      open={Boolean(receiptPreview)}
      receipt={receiptPreview}
      onClose={() => {
        setReceiptPreview(null);
        onClose();
      }}
    />
    </>
  );
}
