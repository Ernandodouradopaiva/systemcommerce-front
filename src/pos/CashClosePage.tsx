import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { cashSessionsApi } from '@/pos/cashSessionsApi';
import { PosReceiptPreviewDialog } from '@/pos/components/PosReceiptPreviewDialog';
import { createIdempotencyKey } from '@/pos/posIdempotency';
import { CASH_CLOSE_METHODS, PAYMENT_METHOD_LABEL } from '@/pos/posLabels';
import { PosLayout } from '@/pos/PosLayout';
import { posReceiptsApi, type PosReceipt } from '@/pos/posReceiptsApi';
import { posTerminalStorage } from '@/pos/posTerminalStorage';
import type {
  CashClosingReceipt,
  CashConference,
  CashReconciliation,
  CashSession,
  PaymentMethodCode,
} from '@/pos/types';
import { PERMISSIONS } from '@/types/permissions';
import { ApiClientError } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

const STEPS = [
  'Resumo esperado',
  'Contagem',
  'Conferência',
  'Justificativa',
  'Comprovante',
] as const;

function parseMoney(raw: string): number | null {
  const n = Number(String(raw).trim().replace(/\./g, '').replace(',', '.'));
  if (Number.isNaN(n) || n < 0) return null;
  return n;
}

/**
 * Fechamento em etapas. Esperado/diferença/saldos vêm exclusivamente da API.
 */
export function CashClosePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showError, showMessage } = useGlobalError();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [session, setSession] = useState<CashSession | null>(null);
  const [recon, setRecon] = useState<CashReconciliation | null>(null);
  const [conference, setConference] = useState<CashConference | null>(null);
  const [receipt, setReceipt] = useState<CashClosingReceipt | null>(null);
  const [officialReceipt, setOfficialReceipt] = useState<PosReceipt | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [closingNotes, setClosingNotes] = useState('');
  const [countedInputs, setCountedInputs] = useState<Record<string, string>>({});
  const closeIdempotencyKeyRef = useRef<string | null>(null);
  const conferenceIdempotencyKeyRef = useRef<string | null>(null);
  const startClosingKeyRef = useRef<string | null>(null);

  const expectedByMethod = useMemo(() => {
    const map: Record<string, number> = {};
    for (const line of recon?.byPaymentMethod ?? []) {
      map[line.method] = Number(line.amount);
    }
    if (recon) {
      map.CASH = Number(recon.expectedCash);
    }
    return map;
  }, [recon]);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const sessionIdParam = searchParams.get('sessionId');
      let current: CashSession | null = null;

      if (sessionIdParam) {
        current = (await cashSessionsApi.getById(sessionIdParam)).data.data;
      } else {
        const terminalId = posTerminalStorage.getTerminalId();
        if (!terminalId) {
          showMessage('Selecione um terminal no PDV antes de fechar o caixa', 'warning');
          navigate('/pdv/caixa/abertura', { replace: true });
          return;
        }
        try {
          current = (await cashSessionsApi.getCurrent(terminalId)).data.data;
        } catch (error) {
          if (error instanceof ApiClientError && error.status === 404) {
            showMessage('Não há sessão aberta neste terminal', 'warning');
            navigate('/pdv/caixa/abertura', { replace: true });
            return;
          }
          throw error;
        }
      }

      if (!current) {
        navigate('/pdv/caixa/abertura', { replace: true });
        return;
      }

      if (current.status === 'CLOSED') {
        const closedReceipt = (await cashSessionsApi.closingReceipt(current.id)).data.data;
        setSession(current);
        setReceipt(closedReceipt);
        try {
          setOfficialReceipt(
            (await posReceiptsApi.get({ type: 'SESSION_CLOSE', cashSessionId: current.id })).data.data,
          );
        } catch {
          setOfficialReceipt(null);
        }
        setStep(4);
        return;
      }

      if (current.status === 'OPEN') {
        if (!startClosingKeyRef.current) {
          startClosingKeyRef.current = createIdempotencyKey('cash-start-closing');
        }
        current = (await cashSessionsApi.startClosing(current.id, startClosingKeyRef.current)).data
          .data;
      }

      const reconciliation = (await cashSessionsApi.reconciliation(current.id)).data.data;
      setSession(current);
      setRecon(reconciliation);

      const initialCounted: Record<string, string> = {};
      for (const method of CASH_CLOSE_METHODS) {
        const expected =
          method === 'CASH'
            ? Number(reconciliation.expectedCash)
            : Number(
                reconciliation.byPaymentMethod.find((m) => m.method === method)?.amount ?? 0,
              );
        initialCounted[method] = String(expected).replace('.', ',');
      }
      setCountedInputs(initialCounted);
      setStep(0);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [navigate, searchParams, showError, showMessage]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const runConference = async () => {
    if (!session) return;
    const cashCounted = parseMoney(countedInputs.CASH ?? '');
    if (cashCounted === null) {
      showMessage('Informe a contagem de dinheiro', 'warning');
      return;
    }
    const countedByMethod = CASH_CLOSE_METHODS.filter((m) => m !== 'CASH')
      .map((method) => {
        const amount = parseMoney(countedInputs[method] ?? '0');
        return amount === null
          ? null
          : { method: method as PaymentMethodCode, amount };
      })
      .filter((x): x is { method: PaymentMethodCode; amount: number } => x !== null);

    setBusy(true);
    try {
      if (!conferenceIdempotencyKeyRef.current) {
        conferenceIdempotencyKeyRef.current = createIdempotencyKey('cash-conference');
      }
      const response = await cashSessionsApi.conference(
        session.id,
        {
          countedAmount: cashCounted,
          countedByMethod,
        },
        conferenceIdempotencyKeyRef.current,
      );
      setConference(response.data.data);
      setStep(2);
      closeIdempotencyKeyRef.current = null;
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const concludeClose = async () => {
    if (!session || !conference) return;
    if (conference.requiresJustification && !closingNotes.trim()) {
      showMessage('Informe a justificativa da diferença', 'warning');
      setStep(3);
      return;
    }
    setBusy(true);
    try {
      const countedByMethod = conference.byPaymentMethod
        .filter((l) => l.method !== 'CASH')
        .map((l) => ({ method: l.method, amount: Number(l.countedAmount) }));

      if (!closeIdempotencyKeyRef.current) {
        closeIdempotencyKeyRef.current = createIdempotencyKey('cash-close');
      }

      const closed = await cashSessionsApi.close(
        session.id,
        {
          countedAmount: Number(conference.countedAmount),
          closingNotes: closingNotes.trim() || null,
          countedByMethod,
        },
        closeIdempotencyKeyRef.current,
      );
      setSession(closed.data.data);
      const closedReceipt = (await cashSessionsApi.closingReceipt(closed.data.data.id)).data.data;
      setReceipt(closedReceipt);
      try {
        setOfficialReceipt(
          (await posReceiptsApi.get({ type: 'SESSION_CLOSE', cashSessionId: closed.data.data.id })).data
            .data,
        );
      } catch {
        setOfficialReceipt(null);
      }
      setStep(4);
      showMessage('Caixa fechado', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <PosLayout>
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
          <CircularProgress aria-label="Carregando fechamento" />
        </Box>
      </PosLayout>
    );
  }

  return (
    <PosLayout>
      <Box sx={{ flex: 1, overflow: 'auto', p: { xs: 1.5, md: 3 } }}>
        <Stack spacing={2} maxWidth={960} mx="auto">
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Typography variant="h4" fontFamily='"Source Serif 4", Georgia, serif'>
              Fechamento de caixa
            </Typography>
            <Button component={RouterLink} to="/pdv" disabled={session?.status === 'CLOSED'}>
              Voltar ao PDV
            </Button>
          </Stack>

          {session ? (
            <Alert severity="info">
              {session.storeName} · Terminal {session.terminalCode} · Operador {session.operatorName} ·
              Sessão {session.id.slice(0, 8)}…
            </Alert>
          ) : null}

          <Stepper activeStep={step} alternativeLabel sx={{ mb: 1 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {step === 0 && recon ? (
            <Stack spacing={2} data-testid="cash-close-summary">
              <Typography variant="h6">Valores esperados (API)</Typography>
              <SummaryGrid recon={recon} />
              <Typography variant="subtitle1">Por forma de pagamento (esperado)</Typography>
              <MethodExpectedTable expectedByMethod={expectedByMethod} />
              <Button variant="contained" onClick={() => setStep(1)}>
                Informar contagem
              </Button>
            </Stack>
          ) : null}

          {step === 1 ? (
            <Stack spacing={2} data-testid="cash-close-count">
              <Typography variant="h6">Valores contados pelo operador</Typography>
              <Typography color="text.secondary">
                A diferença será calculada pela API na conferência. Dinheiro é obrigatório para o
                fechamento físico.
              </Typography>
              {CASH_CLOSE_METHODS.map((method) => (
                <TextField
                  key={method}
                  label={`${PAYMENT_METHOD_LABEL[method] ?? method} (contado)`}
                  value={countedInputs[method] ?? ''}
                  onChange={(e) =>
                    setCountedInputs((prev) => ({ ...prev, [method]: e.target.value }))
                  }
                  fullWidth
                  inputProps={{
                    inputMode: 'decimal',
                    'data-testid': `cash-count-${method}`,
                  }}
                  helperText={
                    expectedByMethod[method] != null
                      ? `Esperado API: ${formatMoney(expectedByMethod[method])}`
                      : undefined
                  }
                />
              ))}
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setStep(0)}>Voltar</Button>
                <Button variant="contained" disabled={busy} onClick={() => void runConference()}>
                  Enviar conferência
                </Button>
              </Stack>
            </Stack>
          ) : null}

          {step === 2 && conference ? (
            <Stack spacing={2} data-testid="cash-close-conference">
              <Typography variant="h6">Conferência oficial (API)</Typography>
              <ConferencePanel conference={conference} />
              {!conference.requiresJustification ? (
                <Alert severity="success">Sem diferença — pode concluir o fechamento.</Alert>
              ) : (
                <Alert severity="warning">Há diferença. Informe a justificativa na próxima etapa.</Alert>
              )}
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setStep(1)}>Voltar</Button>
                {conference.requiresJustification ? (
                  <Button variant="contained" onClick={() => setStep(3)}>
                    Informar justificativa
                  </Button>
                ) : (
                  <CanAccess
                    anyOf={[PERMISSIONS.POS_CLOSE_CASH, PERMISSIONS.POS_FORCE_CLOSE_CASH]}
                  >
                    <Button variant="contained" disabled={busy} onClick={() => void concludeClose()}>
                      Concluir fechamento
                    </Button>
                  </CanAccess>
                )}
              </Stack>
            </Stack>
          ) : null}

          {step === 3 && conference ? (
            <Stack spacing={2} data-testid="cash-close-justification">
              <Typography variant="h6">Justificativa da diferença</Typography>
              <Alert severity="warning">
                Diferença geral (dinheiro): {formatMoney(conference.differenceAmount)}
              </Alert>
              <TextField
                label="Justificativa"
                value={closingNotes}
                onChange={(e) => setClosingNotes(e.target.value)}
                fullWidth
                required
                multiline
                minRows={3}
                inputProps={{ 'data-testid': 'cash-close-notes' }}
              />
              <Stack direction="row" spacing={1}>
                <Button onClick={() => setStep(2)}>Voltar</Button>
                <CanAccess
                  anyOf={[PERMISSIONS.POS_CLOSE_CASH, PERMISSIONS.POS_FORCE_CLOSE_CASH]}
                >
                  <Button
                    variant="contained"
                    disabled={busy || !closingNotes.trim()}
                    onClick={() => void concludeClose()}
                  >
                    Concluir fechamento
                  </Button>
                </CanAccess>
              </Stack>
            </Stack>
          ) : null}

          {step === 4 && receipt ? (
            <Stack spacing={2} data-testid="cash-close-receipt">
              <Typography variant="h6">{receipt.receiptTitle}</Typography>
              <ReceiptView receipt={receipt} />
              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Button
                  variant="contained"
                  onClick={() => {
                    if (officialReceipt) {
                      setPreviewOpen(true);
                    } else {
                      showMessage('Comprovante oficial indisponível', 'warning');
                    }
                  }}
                  data-testid="cash-close-print"
                >
                  Visualizar / imprimir
                </Button>
                <Button component={RouterLink} to="/pdv/caixa/abertura" variant="outlined">
                  Nova abertura
                </Button>
                <Button component={RouterLink} to="/dashboard">
                  Ir ao sistema
                </Button>
              </Stack>
            </Stack>
          ) : null}
        </Stack>
      </Box>
      <PosReceiptPreviewDialog
        open={previewOpen}
        receipt={officialReceipt}
        onClose={() => setPreviewOpen(false)}
      />
    </PosLayout>
  );
}

function SummaryGrid({ recon }: { recon: CashReconciliation }) {
  const rows: [string, number][] = [
    ['Abertura', recon.openingAmount],
    ['Suprimentos', recon.supplies],
    ['Sangrias', recon.withdrawals],
    ['Pagamentos (vendas)', recon.salesReceived],
    ['Cancelamentos (pag.)', recon.cancellations],
    ['Estornos', recon.refunds],
    ['Esperado dinheiro', recon.expectedCash],
    ['Esperado geral', recon.expectedGeneral],
  ];
  return (
    <Table size="small" sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
      <TableBody>
        {rows.map(([label, value]) => (
          <TableRow key={label}>
            <TableCell>{label}</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>
              {formatMoney(value)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MethodExpectedTable({ expectedByMethod }: { expectedByMethod: Record<string, number> }) {
  return (
    <Table size="small" sx={{ bgcolor: 'background.paper' }}>
      <TableHead>
        <TableRow>
          <TableCell>Forma</TableCell>
          <TableCell align="right">Esperado (API)</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {CASH_CLOSE_METHODS.map((method) => (
          <TableRow key={method}>
            <TableCell>{PAYMENT_METHOD_LABEL[method]}</TableCell>
            <TableCell align="right">{formatMoney(expectedByMethod[method] ?? 0)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ConferencePanel({ conference }: { conference: CashConference }) {
  return (
    <Stack spacing={2}>
      <Table size="small" sx={{ bgcolor: 'background.paper' }}>
        <TableBody>
          <TableRow>
            <TableCell>Vendas realizadas</TableCell>
            <TableCell align="right">{conference.salesCount}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Vendas canceladas</TableCell>
            <TableCell align="right">{conference.cancelledSalesCount}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Pagamentos</TableCell>
            <TableCell align="right">{formatMoney(conference.salesReceived)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Suprimentos</TableCell>
            <TableCell align="right">{formatMoney(conference.supplies)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Sangrias</TableCell>
            <TableCell align="right">{formatMoney(conference.withdrawals)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Estornos</TableCell>
            <TableCell align="right">{formatMoney(conference.refunds)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Diferença geral (dinheiro)</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>
              {formatMoney(conference.differenceAmount)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Typography variant="subtitle2">Diferença por forma</Typography>
      <Table size="small" sx={{ bgcolor: 'background.paper' }}>
        <TableHead>
          <TableRow>
            <TableCell>Forma</TableCell>
            <TableCell align="right">Esperado</TableCell>
            <TableCell align="right">Contado</TableCell>
            <TableCell align="right">Diferença</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {conference.byPaymentMethod
            .filter((l) => CASH_CLOSE_METHODS.includes(l.method as (typeof CASH_CLOSE_METHODS)[number]))
            .map((line) => (
              <TableRow key={line.method}>
                <TableCell>{PAYMENT_METHOD_LABEL[line.method] ?? line.method}</TableCell>
                <TableCell align="right">{formatMoney(line.expectedAmount)}</TableCell>
                <TableCell align="right">{formatMoney(line.countedAmount)}</TableCell>
                <TableCell align="right">{formatMoney(line.differenceAmount)}</TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </Stack>
  );
}

function ReceiptView({ receipt }: { receipt: CashClosingReceipt }) {
  return (
    <Box
      id="cash-closing-receipt"
      sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
    >
      <Typography fontWeight={700}>{receipt.storeName}</Typography>
      <Typography variant="body2">
        Terminal {receipt.terminalCode} · Operador {receipt.operatorName}
      </Typography>
      <Typography variant="body2" mb={2}>
        Fechado em{' '}
        {receipt.closedAt ? new Date(receipt.closedAt).toLocaleString('pt-BR') : '—'}
      </Typography>
      <Table size="small">
        <TableBody>
          <TableRow>
            <TableCell>Abertura</TableCell>
            <TableCell align="right">{formatMoney(receipt.openingAmount)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Esperado</TableCell>
            <TableCell align="right">{formatMoney(receipt.expectedCash)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Contado</TableCell>
            <TableCell align="right">{formatMoney(receipt.countedAmount)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Diferença</TableCell>
            <TableCell align="right">{formatMoney(receipt.differenceAmount)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Vendas / canceladas</TableCell>
            <TableCell align="right">
              {receipt.salesCount} / {receipt.cancelledSalesCount}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      {receipt.closingNotes ? (
        <Typography variant="body2" mt={2}>
          Justificativa: {receipt.closingNotes}
        </Typography>
      ) : null}
    </Box>
  );
}
