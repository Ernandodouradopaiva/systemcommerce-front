import EditIcon from '@mui/icons-material/Edit';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import PrintIcon from '@mui/icons-material/Print';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { quotesApi } from '@/quotes/quotesApi';
import { QUOTE_STATUS_LABELS } from '@/quotes/types';
import type { QuoteConversionItemPayload } from '@/quotes/types';
import {
  useApproveQuoteMutation,
  useCancelQuoteMutation,
  useConvertQuoteMutation,
  useDuplicateQuoteMutation,
  useExpireQuoteMutation,
  useMarkNegotiatingMutation,
  useMarkUnderReviewMutation,
  useMarkViewedMutation,
  useQuoteAcceptancesQuery,
  useQuoteQuery,
  useQuoteRevisionsQuery,
  useRegisterAcceptanceMutation,
  useRejectQuoteMutation,
  useSendQuoteMutation,
} from '@/quotes/useQuotes';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('pt-BR');
}

/** Exibe totais oficiais da API — sem recalcular no front. */
function QuoteTotals({
  subtotalAmount,
  discountAmount,
  freightAmount,
  surchargeAmount,
  totalAmount,
}: {
  subtotalAmount: number | string;
  discountAmount: number | string;
  freightAmount: number | string;
  surchargeAmount: number | string;
  totalAmount: number | string;
}) {
  return (
    <Stack spacing={1} sx={{ maxWidth: 320, ml: 'auto' }}>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Subtotal</Typography>
        <Typography>{formatMoney(subtotalAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Desconto</Typography>
        <Typography>{formatMoney(discountAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Frete</Typography>
        <Typography>{formatMoney(freightAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Acréscimo</Typography>
        <Typography>{formatMoney(surchargeAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between" pt={1}>
        <Typography fontWeight={700}>Total (API)</Typography>
        <Chip label={formatMoney(totalAmount)} color="primary" sx={{ fontWeight: 700 }} />
      </Stack>
    </Stack>
  );
}

const QUOTE_CHANNEL_LABELS: Record<string, string> = {
  ERP: 'ERP',
  POS: 'PDV',
  ONLINE: 'Online',
  WHOLESALE: 'Atacado',
  OTHER: 'Outro',
};

type ConvertItemState = { quoteItemId: string; label: string; max: number; selected: boolean; quantity: string };

function PartialConvertDialog({
  open,
  items,
  onClose,
  onConfirm,
  loading,
}: {
  open: boolean;
  items: ConvertItemState[];
  onClose: () => void;
  onConfirm: (payload: QuoteConversionItemPayload[]) => void;
  loading: boolean;
}) {
  const [state, setState] = useState<ConvertItemState[]>(items);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Conversão parcial em pedido de venda</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" mb={2}>
          Selecione os itens (e quantidades) a converter. Deixe todos desmarcados para converter o
          orçamento por completo.
        </Typography>
        <Stack spacing={1.5}>
          {(state.length > 0 ? state : items).map((item, idx) => (
            <Stack key={item.quoteItemId} direction="row" spacing={2} alignItems="center">
              <FormControlLabel
                sx={{ flexGrow: 1 }}
                control={
                  <Checkbox
                    checked={item.selected}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setState((prev) => {
                        const base = prev.length > 0 ? prev : items;
                        return base.map((it, i) => (i === idx ? { ...it, selected: checked } : it));
                      });
                    }}
                  />
                }
                label={item.label}
              />
              <TextField
                size="small"
                label="Qtd a converter"
                sx={{ width: 160 }}
                disabled={!item.selected}
                value={item.quantity}
                onChange={(e) => {
                  const value = e.target.value;
                  setState((prev) => {
                    const base = prev.length > 0 ? prev : items;
                    return base.map((it, i) => (i === idx ? { ...it, quantity: value } : it));
                  });
                }}
              />
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          disabled={loading}
          onClick={() => {
            const base = state.length > 0 ? state : items;
            const selected = base.filter((it) => it.selected);
            const payload: QuoteConversionItemPayload[] = selected.map((it) => ({
              quoteItemId: it.quoteItemId,
              quantity: Number(it.quantity.replace(',', '.')) || 0,
            }));
            onConfirm(payload);
          }}
        >
          Converter
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function QuoteDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = useQuoteQuery(id);
  const revisionsQuery = useQuoteRevisionsQuery(id);
  const acceptancesQuery = useQuoteAcceptancesQuery(id);
  const cancelMutation = useCancelQuoteMutation();
  const duplicateMutation = useDuplicateQuoteMutation();
  const convertMutation = useConvertQuoteMutation();
  const approveMutation = useApproveQuoteMutation();
  const rejectMutation = useRejectQuoteMutation();
  const sendMutation = useSendQuoteMutation();
  const markUnderReviewMutation = useMarkUnderReviewMutation();
  const markViewedMutation = useMarkViewedMutation();
  const markNegotiatingMutation = useMarkNegotiatingMutation();
  const expireMutation = useExpireQuoteMutation();
  const registerAcceptanceMutation = useRegisterAcceptanceMutation(id ?? '');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [acceptForm, setAcceptForm] = useState({ acceptedByName: '', acceptedByEmail: '', notes: '' });
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(false);

  if (query.isLoading) return <PageLoader label="Carregando orçamento..." />;
  if (query.isError || !query.data) {
    return <Alert severity="error">Orçamento não encontrado ou indisponível.</Alert>;
  }

  const quote = query.data;

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showMessage(success, 'success');
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const onPrint = async () => {
    if (!id) return;
    try {
      await quotesApi.printData(id);
      window.print();
    } catch (error) {
      showError(error);
    }
  };

  const convertItems: ConvertItemState[] = quote.items.map((item) => ({
    quoteItemId: item.id,
    label: `${item.productName} — pendente: ${formatQuantity(item.remainingToConvert ?? item.quantity)}`,
    max: Number(item.remainingToConvert ?? item.quantity),
    selected: false,
    quantity: String(item.remainingToConvert ?? item.quantity),
  }));

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }} className="quote-print-area">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          gap={2}
          mb={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">Orçamento {quote.quoteNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={QUOTE_STATUS_LABELS[quote.status]} color="primary" />
              <Chip label={`Loja ${quote.storeCode}`} variant="outlined" />
              {quote.channel ? (
                <Chip label={`Canal: ${QUOTE_CHANNEL_LABELS[quote.channel] ?? quote.channel}`} variant="outlined" />
              ) : null}
              {quote.validUntil ? (
                <Chip label={`Validade: ${quote.validUntil}`} variant="outlined" />
              ) : null}
              {quote.validityDays != null ? (
                <Chip label={`${quote.validityDays} dia(s) de validade`} variant="outlined" />
              ) : null}
              {quote.revisionNumber != null ? (
                <Chip label={`Revisão nº ${quote.revisionNumber}`} variant="outlined" />
              ) : null}
            </Stack>
            <Typography color="text.secondary">
              Cliente: {quote.customerName ?? '—'} · Vendedor: {quote.sellerName ?? '—'}
              {quote.sellerProfileCode ? ` (perfil ${quote.sellerProfileCode})` : ''}
            </Typography>
            <Typography color="text.secondary">
              Tabela de preço: {quote.priceTableCode ?? '—'} · Condição de pagamento:{' '}
              {quote.paymentCondition ?? '—'} · Transportadora: {quote.carrierName ?? '—'}
              {quote.expectedDeliveryDate ? ` · Previsão de entrega: ${quote.expectedDeliveryDate}` : ''}
            </Typography>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/quotes" variant="outlined">
              Voltar
            </Button>
            {quote.canEdit ? (
              <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
                <Button
                  component={RouterLink}
                  to={`/quotes/${quote.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Editar
                </Button>
              </CanAccess>
            ) : null}
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await sendMutation.mutateAsync(quote.id);
                  }, 'Orçamento marcado como enviado')
                }
              >
                Enviar
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await markUnderReviewMutation.mutateAsync(quote.id);
                  }, 'Orçamento marcado como em análise')
                }
              >
                Em análise
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await markViewedMutation.mutateAsync(quote.id);
                  }, 'Orçamento marcado como visualizado')
                }
              >
                Visualizado
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await markNegotiatingMutation.mutateAsync(quote.id);
                  }, 'Orçamento marcado como em negociação')
                }
              >
                Em negociação
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() => setAcceptOpen(true)}
              >
                Registrar aceite
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await approveMutation.mutateAsync(quote.id);
                  }, 'Orçamento aprovado')
                }
              >
                Aprovar
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
              <Button color="warning" variant="outlined" disabled={busy} onClick={() => setConfirmReject(true)}>
                Rejeitar
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_CREATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    const dup = await duplicateMutation.mutateAsync(quote.id);
                    navigate(`/quotes/${dup.id}`);
                  }, 'Orçamento duplicado')
                }
              >
                Duplicar
              </Button>
            </CanAccess>
            {quote.canConvert ? (
              <CanAccess permission={PERMISSIONS.QUOTE_CONVERT}>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={busy}
                  onClick={() => setConvertOpen(true)}
                >
                  Converter
                </Button>
              </CanAccess>
            ) : null}
            {quote.status === 'EXPIRED' ? (
              <CanAccess permission={PERMISSIONS.QUOTE_FORCE_CONVERT_EXPIRED}>
                <Button
                  variant="outlined"
                  color="secondary"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const order = await convertMutation.mutateAsync({
                        id: quote.id,
                        payload: { forceExpired: true },
                      });
                      navigate(`/sales-orders/${order.id}`);
                    }, 'Orçamento expirado convertido manualmente')
                  }
                >
                  Forçar conversão (expirado)
                </Button>
              </CanAccess>
            ) : null}
            {quote.status !== 'EXPIRED' &&
            quote.status !== 'CONVERTED' &&
            quote.status !== 'CANCELLED' &&
            quote.status !== 'REJECTED' ? (
              <CanAccess permission={PERMISSIONS.QUOTE_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await expireMutation.mutateAsync(quote.id);
                    }, 'Orçamento expirado')
                  }
                >
                  Expirar
                </Button>
              </CanAccess>
            ) : null}
            {quote.canCancel ? (
              <CanAccess permission={PERMISSIONS.QUOTE_CANCEL}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmCancel(true)}>
                  Cancelar
                </Button>
              </CanAccess>
            ) : null}
            <CanAccess permission={PERMISSIONS.QUOTE_READ}>
              <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => void onPrint()}>
                Imprimir
              </Button>
            </CanAccess>
            <CanAccess permission={PERMISSIONS.QUOTE_READ}>
              <Button
                variant="outlined"
                startIcon={<PictureAsPdfOutlinedIcon />}
                component={RouterLink}
                to={`/quotes/${quote.id}/pdf`}
                target="_blank"
              >
                PDF
              </Button>
            </CanAccess>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Produto</TableCell>
              <TableCell align="right">Qtd</TableCell>
              <TableCell align="right">Preço unit.</TableCell>
              <TableCell align="right">Desconto</TableCell>
              <TableCell align="right">Total linha (API)</TableCell>
              <TableCell align="right">Convertido</TableCell>
              <TableCell>Origem do preço</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quote.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantity)}</TableCell>
                <TableCell align="right">{formatMoney(item.unitPrice)}</TableCell>
                <TableCell align="right">{formatMoney(item.discountAmount)}</TableCell>
                <TableCell align="right">{formatMoney(item.lineTotal)}</TableCell>
                <TableCell align="right">
                  {item.quantityConverted != null ? formatQuantity(item.quantityConverted) : '—'}
                </TableCell>
                <TableCell>{item.priceOrigin ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <QuoteTotals
          subtotalAmount={quote.subtotalAmount}
          discountAmount={quote.discountAmount}
          freightAmount={quote.freightAmount}
          surchargeAmount={quote.surchargeAmount}
          totalAmount={quote.totalAmount}
        />

        {quote.notes ? (
          <Typography mt={2} color="text.secondary">
            Observações: {quote.notes}
          </Typography>
        ) : null}
      </Paper>

      <Paper sx={{ p: 0 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, pt: 1 }}>
          <Tab label="Revisões" />
          <Tab label="Aceites" />
        </Tabs>
        <Divider />
        <Box sx={{ p: 2 }}>
          {tab === 0 ? (
            revisionsQuery.isLoading ? (
              <PageLoader label="Carregando revisões..." />
            ) : !revisionsQuery.data || revisionsQuery.data.length === 0 ? (
              <Typography color="text.secondary">Nenhuma revisão registrada.</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Revisão</TableCell>
                    <TableCell>Data</TableCell>
                    <TableCell>Motivo</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {revisionsQuery.data.map((rev) => (
                    <TableRow key={rev.id}>
                      <TableCell>{rev.revisionNumber}</TableCell>
                      <TableCell>{formatDateTime(rev.createdAt)}</TableCell>
                      <TableCell>{rev.changeNotes ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : null}

          {tab === 1 ? (
            acceptancesQuery.isLoading ? (
              <PageLoader label="Carregando aceites..." />
            ) : !acceptancesQuery.data || acceptancesQuery.data.length === 0 ? (
              <Typography color="text.secondary">Nenhum aceite registrado.</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Data</TableCell>
                    <TableCell>Aceito por</TableCell>
                    <TableCell>Canal</TableCell>
                    <TableCell>Observações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {acceptancesQuery.data.map((acc) => (
                    <TableRow key={acc.id}>
                      <TableCell>{formatDateTime(acc.acceptedAt)}</TableCell>
                      <TableCell>
                        {acc.acceptedByName ?? '—'}
                        {acc.acceptedByEmail ? ` (${acc.acceptedByEmail})` : ''}
                      </TableCell>
                      <TableCell>{acc.channel ?? '—'}</TableCell>
                      <TableCell>{acc.notes ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : null}
        </Box>
      </Paper>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancelar orçamento"
        description="Confirma o cancelamento? A decisão é processada pela API."
        confirmLabel="Cancelar orçamento"
        loading={cancelMutation.isPending}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() =>
          void run(async () => {
            await cancelMutation.mutateAsync({ id: quote.id });
            setConfirmCancel(false);
          }, 'Orçamento cancelado')
        }
      />

      <ConfirmDialog
        open={confirmReject}
        title="Rejeitar orçamento"
        description="Confirma a rejeição do orçamento? A decisão é processada pela API."
        confirmLabel="Rejeitar"
        loading={rejectMutation.isPending}
        onCancel={() => setConfirmReject(false)}
        onConfirm={() =>
          void run(async () => {
            await rejectMutation.mutateAsync({ id: quote.id });
            setConfirmReject(false);
          }, 'Orçamento rejeitado')
        }
      />

      <PartialConvertDialog
        open={convertOpen}
        items={convertItems}
        loading={convertMutation.isPending}
        onClose={() => setConvertOpen(false)}
        onConfirm={(items) =>
          void run(async () => {
            const order = await convertMutation.mutateAsync({
              id: quote.id,
              payload: items.length > 0 ? { items } : undefined,
            });
            setConvertOpen(false);
            navigate(`/sales-orders/${order.id}`);
          }, 'Conversão processada pela API')
        }
      />

      <Dialog open={acceptOpen} onClose={() => setAcceptOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar aceite do orçamento</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Nome de quem aceitou"
              fullWidth
              value={acceptForm.acceptedByName}
              onChange={(e) => setAcceptForm((p) => ({ ...p, acceptedByName: e.target.value }))}
            />
            <TextField
              label="E-mail de quem aceitou"
              fullWidth
              value={acceptForm.acceptedByEmail}
              onChange={(e) => setAcceptForm((p) => ({ ...p, acceptedByEmail: e.target.value }))}
            />
            <TextField
              label="Observações"
              fullWidth
              multiline
              minRows={2}
              value={acceptForm.notes}
              onChange={(e) => setAcceptForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAcceptOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={registerAcceptanceMutation.isPending}
            onClick={() =>
              void run(async () => {
                await registerAcceptanceMutation.mutateAsync({
                  acceptedByName: acceptForm.acceptedByName.trim() || null,
                  acceptedByEmail: acceptForm.acceptedByEmail.trim() || null,
                  notes: acceptForm.notes.trim() || null,
                });
                setAcceptOpen(false);
                setAcceptForm({ acceptedByName: '', acceptedByEmail: '', notes: '' });
              }, 'Aceite registrado')
            }
          >
            Registrar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
