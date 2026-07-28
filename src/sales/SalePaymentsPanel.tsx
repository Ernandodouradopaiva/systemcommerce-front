import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { PAYMENT_METHOD_OPTIONS, paymentMethodLabel, paymentStatusLabel } from '@/payments/paymentLabels';
import type { Payment, PaymentMethod } from '@/payments/types';
import {
  useCancelPaymentMutation,
  useConfirmPaymentMutation,
  useRegisterPaymentMutation,
  useSaleChangeQuery,
  useSaleFinancialSummaryQuery,
  useSalePaymentBalanceQuery,
} from '@/payments/usePayments';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney } from '@/utils/format';

type SalePaymentsPanelProps = {
  saleId: string;
  enabled: boolean;
};

export function SalePaymentsPanel({ saleId, enabled }: SalePaymentsPanelProps) {
  const { showError, showMessage } = useGlobalError();
  const balanceQuery = useSalePaymentBalanceQuery(saleId, enabled);
  const summaryQuery = useSaleFinancialSummaryQuery(saleId, enabled);

  const [method, setMethod] = useState<PaymentMethod>('PIX');
  const [amount, setAmount] = useState('');
  const [tendered, setTendered] = useState('');
  const [installments, setInstallments] = useState('1');
  const [externalReference, setExternalReference] = useState('');
  const [notes, setNotes] = useState('');
  const [cancelPaymentId, setCancelPaymentId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [amountSeeded, setAmountSeeded] = useState(false);

  const tenderedNumber = Number(tendered);
  const changeQuery = useSaleChangeQuery(
    saleId,
    method === 'CASH' && Number.isFinite(tenderedNumber) && tenderedNumber > 0
      ? tenderedNumber
      : null,
    enabled && method === 'CASH',
  );

  const registerMutation = useRegisterPaymentMutation();
  const confirmMutation = useConfirmPaymentMutation();
  const cancelMutation = useCancelPaymentMutation();

  useEffect(() => {
    if (balanceQuery.isError) {
      showError(balanceQuery.error);
    }
  }, [balanceQuery.isError, balanceQuery.error, showError]);

  useEffect(() => {
    if (balanceQuery.data && !amountSeeded) {
      setAmount(String(balanceQuery.data.balanceDue));
      setAmountSeeded(true);
    }
  }, [balanceQuery.data, amountSeeded]);

  useEffect(() => {
    setAmountSeeded(false);
  }, [saleId]);

  const onRegister = async () => {
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showMessage('Informe um valor de pagamento positivo', 'warning');
      return;
    }
    try {
      await registerMutation.mutateAsync({
        saleId,
        method,
        amount: parsedAmount,
        installments: Number(installments) || 1,
        tenderedAmount:
          method === 'CASH' && Number.isFinite(Number(tendered)) ? Number(tendered) : null,
        externalReference: externalReference.trim() || null,
        notes: notes.trim() || null,
        confirmImmediately: true,
      });
      showMessage('Pagamento registrado e confirmado pela API', 'success');
      setNotes('');
      setExternalReference('');
      setTendered('');
      setAmountSeeded(false);
    } catch (error) {
      showError(error);
    }
  };

  const onConfirmPending = async (paymentId: string) => {
    try {
      await confirmMutation.mutateAsync(paymentId);
      showMessage('Pagamento confirmado pela API', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const onCancelPayment = async () => {
    if (!cancelPaymentId || !cancelReason.trim()) {
      showMessage('Informe o motivo do cancelamento do pagamento', 'warning');
      return;
    }
    try {
      await cancelMutation.mutateAsync({
        id: cancelPaymentId,
        payload: { reason: cancelReason.trim() },
      });
      showMessage('Pagamento cancelado — histórico preservado na API', 'success');
      setCancelPaymentId(null);
      setCancelReason('');
      setAmountSeeded(false);
    } catch (error) {
      showError(error);
    }
  };

  if (!enabled) {
    return null;
  }

  const balance = balanceQuery.data;
  const summary = summaryQuery.data;
  const payments = summary?.payments ?? [];

  const columns: DataTableColumn<Payment>[] = [
    {
      id: 'method',
      label: 'Forma',
      render: (row) => paymentMethodLabel(row.method),
    },
    {
      id: 'amount',
      label: 'Valor',
      align: 'right',
      render: (row) => formatMoney(row.amount),
    },
    {
      id: 'change',
      label: 'Troco (API)',
      align: 'right',
      render: (row) => formatMoney(row.changeAmount),
    },
    {
      id: 'status',
      label: 'Status',
      render: (row) => <Chip size="small" label={paymentStatusLabel(row.status)} />,
    },
    {
      id: 'paidAt',
      label: 'Data',
      render: (row) => formatDateTime(row.paidAt),
    },
    {
      id: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Stack direction="row" gap={1} justifyContent="flex-end">
          {row.status === 'PENDING' ? (
            <Button size="small" onClick={() => void onConfirmPending(row.id)}>
              Confirmar
            </Button>
          ) : null}
          {row.status === 'PENDING' || row.status === 'CONFIRMED' ? (
            <Button size="small" color="error" onClick={() => setCancelPaymentId(row.id)}>
              Cancelar
            </Button>
          ) : null}
        </Stack>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Pagamentos
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Saldo, troco e status financeiro são calculados exclusivamente na API.
      </Typography>

      {balanceQuery.isLoading || summaryQuery.isLoading ? (
        <InlineLoader label="Carregando resumo financeiro..." />
      ) : null}

      {balance ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} mb={2} flexWrap="wrap">
          <Chip label={`Total venda: ${formatMoney(balance.saleTotal)}`} />
          <Chip label={`Pago confirmado: ${formatMoney(balance.confirmedPaid)}`} color="success" />
          <Chip
            label={`Saldo a pagar: ${formatMoney(balance.balanceDue)}`}
            color={balance.balanceDue > 0 ? 'warning' : 'default'}
          />
          {summary?.fullyPaid ? <Chip label="Quitada" color="success" /> : null}
        </Stack>
      ) : null}

      <CanAccess permission={PERMISSIONS.PAYMENT_MANAGE}>
        <Stack spacing={1.5} mb={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1}>
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel id="payment-method">Forma</InputLabel>
              <Select
                labelId="payment-method"
                label="Forma"
                value={method}
                onChange={(event) => setMethod(event.target.value as PaymentMethod)}
                inputProps={{ 'aria-label': 'Forma de pagamento' }}
              >
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Valor"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputProps={{ min: 0.01, step: '0.01', 'aria-label': 'Valor do pagamento' }}
            />
            {method === 'CASH' ? (
              <TextField
                label="Valor recebido"
                type="number"
                value={tendered}
                onChange={(event) => setTendered(event.target.value)}
                inputProps={{ min: 0, step: '0.01', 'aria-label': 'Valor recebido em dinheiro' }}
              />
            ) : null}
            <TextField
              label="Parcelas"
              type="number"
              value={installments}
              onChange={(event) => setInstallments(event.target.value)}
              sx={{ width: 110 }}
              inputProps={{ min: 1, 'aria-label': 'Parcelas' }}
            />
          </Stack>
          {method === 'CASH' && changeQuery.data ? (
            <Alert severity="info">
              Troco oficial da API: {formatMoney(changeQuery.data.changeAmount)} (saldo{' '}
              {formatMoney(changeQuery.data.balanceDue)})
            </Alert>
          ) : null}
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1}>
            <TextField
              label="Referência externa"
              value={externalReference}
              onChange={(event) => setExternalReference(event.target.value)}
              fullWidth
            />
            <TextField
              label="Observação"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              fullWidth
            />
          </Stack>
          <Button
            variant="contained"
            onClick={() => void onRegister()}
            disabled={registerMutation.isPending || (balance?.balanceDue ?? 0) <= 0}
          >
            Registrar pagamento
          </Button>
        </Stack>
      </CanAccess>

      <DataTable
        columns={columns}
        rows={payments}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum pagamento registrado."
      />

      <Dialog
        open={Boolean(cancelPaymentId)}
        onClose={cancelMutation.isPending ? undefined : () => setCancelPaymentId(null)}
      >
        <DialogTitle>Cancelar pagamento</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            O registro não será excluído. O motivo fica no histórico da API.
          </Typography>
          <TextField
            fullWidth
            autoFocus
            label="Motivo"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            inputProps={{ 'aria-label': 'Motivo do cancelamento do pagamento' }}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setCancelPaymentId(null);
              setCancelReason('');
            }}
            disabled={cancelMutation.isPending}
          >
            Voltar
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void onCancelPayment()}
            disabled={cancelMutation.isPending}
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
