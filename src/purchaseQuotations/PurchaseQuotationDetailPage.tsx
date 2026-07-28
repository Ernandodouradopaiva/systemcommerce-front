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
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { purchaseQuotationsApi } from '@/purchaseQuotations/purchaseQuotationsApi';
import {
  PURCHASE_QUOTATION_STATUS_LABELS,
  QUOTATION_INVITE_STATUS_LABELS,
  SELECTION_CRITERIA_LABELS,
  type SupplierQuotationResponseItemPayload,
} from '@/purchaseQuotations/types';
import {
  useCancelPurchaseQuotationMutation,
  useClosePurchaseQuotationMutation,
  useGeneratePurchaseOrdersMutation,
  useInviteSuppliersMutation,
  usePurchaseQuotationComparisonQuery,
  usePurchaseQuotationQuery,
  usePurchaseQuotationStatusHistoryQuery,
  useRegisterSupplierResponseMutation,
  useSelectQuotationItemsMutation,
  useSendPurchaseQuotationMutation,
} from '@/purchaseQuotations/usePurchaseQuotations';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

function parseNum(value: string): number | null {
  const t = value.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

type ResponseItemForm = {
  quotationItemId: string;
  description: string;
  unitPrice: string;
  quantityAvailable: string;
  freightAmount: string;
  taxAmount: string;
  discountAmount: string;
  leadTimeDays: string;
  brandOffered: string;
};

export function PurchaseQuotationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = usePurchaseQuotationQuery(id);
  const statusHistoryQuery = usePurchaseQuotationStatusHistoryQuery(id);
  const comparisonQuery = usePurchaseQuotationComparisonQuery(id);

  const sendMutation = useSendPurchaseQuotationMutation();
  const inviteMutation = useInviteSuppliersMutation();
  const registerResponseMutation = useRegisterSupplierResponseMutation();
  const selectItemsMutation = useSelectQuotationItemsMutation();
  const generateOrdersMutation = useGeneratePurchaseOrdersMutation();
  const closeMutation = useClosePurchaseQuotationMutation();
  const cancelMutation = useCancelPurchaseQuotationMutation();

  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [inviteDialog, setInviteDialog] = useState(false);
  const [inviteSupplierIds, setInviteSupplierIds] = useState('');
  const [responseDialogSupplierId, setResponseDialogSupplierId] = useState<string | null>(null);
  const [responseForm, setResponseForm] = useState({
    paymentCondition: '',
    freightAmount: '0',
    taxAmount: '0',
    discountAmount: '0',
    leadTimeDays: '',
    validUntil: '',
    notes: '',
  });
  const [responseItems, setResponseItems] = useState<ResponseItemForm[]>([]);
  const [autoSelectLowest, setAutoSelectLowest] = useState(false);
  const [selectDialog, setSelectDialog] = useState(false);
  const [selections, setSelections] = useState<Record<string, { responseItemId: string; quantitySelected: string }>>(
    {},
  );
  const [generateDialog, setGenerateDialog] = useState(false);
  const [generateWarehouseId, setGenerateWarehouseId] = useState('');
  const [generateExpectedDate, setGenerateExpectedDate] = useState('');
  const [generateNotes, setGenerateNotes] = useState('');

  const quotation = query.data;

  if (query.isLoading) return <PageLoader label="Carregando cotação de compra..." />;
  if (query.isError || !quotation) {
    return <Alert severity="error">Cotação de compra não encontrada ou indisponível.</Alert>;
  }

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showMessage(success, 'success');
      await query.refetch();
      await statusHistoryQuery.refetch();
      await comparisonQuery.refetch();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const onPrint = async () => {
    if (!id) return;
    try {
      await purchaseQuotationsApi.printData(id);
      window.print();
    } catch (error) {
      showError(error);
    }
  };

  const openInviteDialog = () => {
    setInviteSupplierIds('');
    setInviteDialog(true);
  };

  const submitInvite = () =>
    run(async () => {
      const supplierIds = inviteSupplierIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (supplierIds.length === 0) return;
      await inviteMutation.mutateAsync({ id: quotation.id, payload: { supplierIds } });
      setInviteDialog(false);
    }, 'Fornecedores convidados');

  const openResponseDialog = (supplierId: string) => {
    setResponseForm({
      paymentCondition: '',
      freightAmount: '0',
      taxAmount: '0',
      discountAmount: '0',
      leadTimeDays: '',
      validUntil: '',
      notes: '',
    });
    setResponseItems(
      quotation.items.map((item) => ({
        quotationItemId: item.id,
        description: item.description,
        unitPrice: '',
        quantityAvailable: String(item.quantity),
        freightAmount: '0',
        taxAmount: '0',
        discountAmount: '0',
        leadTimeDays: '',
        brandOffered: '',
      })),
    );
    setResponseDialogSupplierId(supplierId);
  };

  const submitResponse = () =>
    run(async () => {
      if (!responseDialogSupplierId) return;
      const items: SupplierQuotationResponseItemPayload[] = responseItems
        .filter((item) => parseNum(item.unitPrice) !== null)
        .map((item) => ({
          quotationItemId: item.quotationItemId,
          unitPrice: parseNum(item.unitPrice) ?? 0,
          quantityAvailable: parseNum(item.quantityAvailable),
          freightAmount: parseNum(item.freightAmount),
          taxAmount: parseNum(item.taxAmount),
          discountAmount: parseNum(item.discountAmount),
          leadTimeDays: item.leadTimeDays.trim() ? Number(item.leadTimeDays) : null,
          brandOffered: item.brandOffered.trim() || null,
        }));
      if (items.length === 0) {
        throw new Error('Informe o preço unitário de ao menos um item.');
      }
      await registerResponseMutation.mutateAsync({
        id: quotation.id,
        supplierId: responseDialogSupplierId,
        payload: {
          paymentCondition: responseForm.paymentCondition.trim() || null,
          freightAmount: parseNum(responseForm.freightAmount),
          taxAmount: parseNum(responseForm.taxAmount),
          discountAmount: parseNum(responseForm.discountAmount),
          leadTimeDays: responseForm.leadTimeDays.trim() ? Number(responseForm.leadTimeDays) : null,
          validUntil: responseForm.validUntil.trim() || null,
          notes: responseForm.notes.trim() || null,
          items,
        },
      });
      setResponseDialogSupplierId(null);
    }, 'Resposta do fornecedor registrada');

  const openSelectDialog = () => {
    setAutoSelectLowest(false);
    setSelections({});
    setSelectDialog(true);
  };

  const submitSelection = () =>
    run(async () => {
      if (autoSelectLowest) {
        await selectItemsMutation.mutateAsync({
          id: quotation.id,
          payload: { autoSelectLowestPrice: true },
        });
        setSelectDialog(false);
        return;
      }
      const entries = Object.entries(selections).filter(([, v]) => v.responseItemId.trim());
      if (entries.length === 0) {
        throw new Error('Selecione ao menos uma oferta ou marque seleção automática.');
      }
      await selectItemsMutation.mutateAsync({
        id: quotation.id,
        payload: {
          selections: entries.map(([quotationItemId, v]) => ({
            quotationItemId,
            responseItemId: v.responseItemId.trim(),
            quantitySelected: parseNum(v.quantitySelected),
          })),
        },
      });
      setSelectDialog(false);
    }, 'Itens selecionados');

  const openGenerateDialog = () => {
    setGenerateWarehouseId('');
    setGenerateExpectedDate('');
    setGenerateNotes('');
    setGenerateDialog(true);
  };

  const submitGenerate = () =>
    run(async () => {
      if (!generateWarehouseId.trim()) {
        throw new Error('Informe o depósito de destino.');
      }
      const orders = await generateOrdersMutation.mutateAsync({
        id: quotation.id,
        payload: {
          warehouseId: generateWarehouseId.trim(),
          expectedDate: generateExpectedDate.trim() || null,
          notes: generateNotes.trim() || null,
        },
      });
      setGenerateDialog(false);
      if (orders.length === 1) {
        navigate(`/purchase-orders/${orders[0].id}`);
      }
    }, 'Pedido(s) de compra gerado(s) pela API');

  const comparison = comparisonQuery.data;

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }} className="purchase-quotation-print-area">
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2} mb={2}>
          <Stack spacing={1}>
            <Typography variant="h4">Cotação {quotation.quotationNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={PURCHASE_QUOTATION_STATUS_LABELS[quotation.status]} color="primary" />
              <Chip label={`Loja ${quotation.storeCode}`} variant="outlined" />
              <Chip
                label={`Critério: ${SELECTION_CRITERIA_LABELS[quotation.selectionCriteria]}`}
                variant="outlined"
              />
            </Stack>
            <Typography color="text.secondary">
              Comprador: {quotation.buyerName ?? '—'}
              {quotation.purchaseRequestNumber
                ? ` · Solicitação de origem: ${quotation.purchaseRequestNumber}`
                : ''}
              {quotation.responseDeadline
                ? ` · Prazo de resposta: ${formatDateTime(quotation.responseDeadline)}`
                : ''}
            </Typography>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/purchase-quotations" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_UPDATE}>
              <Button variant="outlined" disabled={busy} onClick={openInviteDialog}>
                Convidar fornecedores
              </Button>
            </CanAccess>
            {quotation.canSend ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await sendMutation.mutateAsync(quotation.id);
                    }, 'Cotação enviada aos fornecedores')
                  }
                >
                  Enviar
                </Button>
              </CanAccess>
            ) : null}
            {quotation.canSelectItems ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_UPDATE}>
                <Button variant="outlined" disabled={busy} onClick={openSelectDialog}>
                  Selecionar itens
                </Button>
              </CanAccess>
            ) : null}
            {quotation.canGeneratePurchaseOrders ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_GENERATE_PO}>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={busy}
                  onClick={openGenerateDialog}
                >
                  Gerar pedido(s)
                </Button>
              </CanAccess>
            ) : null}
            {quotation.canClose ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await closeMutation.mutateAsync(quotation.id);
                    }, 'Cotação encerrada')
                  }
                >
                  Encerrar
                </Button>
              </CanAccess>
            ) : null}
            {quotation.canCancel ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_CANCEL}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmCancel(true)}>
                  Cancelar
                </Button>
              </CanAccess>
            ) : null}
            <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_READ}>
              <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => void onPrint()}>
                Imprimir
              </Button>
            </CanAccess>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="h6" gutterBottom>
          Itens solicitados
        </Typography>
        <Table size="small" sx={{ mb: 3 }}>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell align="right">Qtd</TableCell>
              <TableCell align="right">Qtd selecionada (API)</TableCell>
              <TableCell align="right">Pendente (API)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quotation.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.description}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantity)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantitySelected)}</TableCell>
                <TableCell align="right">{formatQuantity(item.pendingSelection)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Typography variant="h6" gutterBottom>
          Fornecedores convidados
        </Typography>
        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>Fornecedor</TableCell>
              <TableCell>Convidado em</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Respondeu?</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quotation.suppliers.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell>{supplier.supplierName}</TableCell>
                <TableCell>{formatDateTime(supplier.invitedAt)}</TableCell>
                <TableCell>
                  <Chip size="small" label={QUOTATION_INVITE_STATUS_LABELS[supplier.status]} />
                </TableCell>
                <TableCell>{supplier.hasResponse ? 'Sim' : 'Não'}</TableCell>
                <TableCell align="right">
                  {quotation.canRegisterResponse ? (
                    <CanAccess permission={PERMISSIONS.PURCHASE_QUOTATION_UPDATE}>
                      <Button size="small" onClick={() => openResponseDialog(supplier.supplierId)}>
                        Registrar resposta
                      </Button>
                    </CanAccess>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
            {quotation.suppliers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography color="text.secondary" py={1}>
                    Nenhum fornecedor convidado.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        {quotation.notes ? (
          <Typography color="text.secondary" mt={1}>
            Observações: {quotation.notes}
          </Typography>
        ) : null}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Mapa comparativo (API)
        </Typography>
        {comparisonQuery.isLoading ? (
          <PageLoader label="Carregando comparativo..." />
        ) : (comparison?.items.length ?? 0) === 0 ? (
          <Typography color="text.secondary" py={1}>
            Nenhuma resposta registrada para comparação.
          </Typography>
        ) : (
          <Stack spacing={3}>
            {comparison!.items.map((item) => (
              <Box key={item.quotationItemId}>
                <Typography fontWeight={600} mb={1}>
                  {item.description} — solicitado: {formatQuantity(item.quantity)} · selecionado:{' '}
                  {formatQuantity(item.quantitySelected)}
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Fornecedor</TableCell>
                      <TableCell align="right">Preço unit.</TableCell>
                      <TableCell align="right">Qtd disponível</TableCell>
                      <TableCell align="right">Frete</TableCell>
                      <TableCell align="right">Prazo (dias)</TableCell>
                      <TableCell align="right">Custo total (API)</TableCell>
                      <TableCell>Situação</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {item.offers.map((offer) => (
                      <TableRow key={offer.responseItemId}>
                        <TableCell>{offer.supplierName}</TableCell>
                        <TableCell align="right">{formatMoney(offer.unitPrice)}</TableCell>
                        <TableCell align="right">{formatQuantity(offer.quantityAvailable)}</TableCell>
                        <TableCell align="right">{formatMoney(offer.freightAmount)}</TableCell>
                        <TableCell align="right">{offer.leadTimeDays ?? '—'}</TableCell>
                        <TableCell align="right">{formatMoney(offer.totalCost)}</TableCell>
                        <TableCell>
                          <Stack direction="row" gap={0.5} flexWrap="wrap">
                            {offer.lowestPrice ? (
                              <Chip size="small" color="success" label="Menor preço" />
                            ) : null}
                            {offer.selected ? (
                              <Chip size="small" color="primary" label="Selecionado" />
                            ) : null}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Histórico de status
        </Typography>
        {statusHistoryQuery.isLoading ? (
          <PageLoader label="Carregando histórico..." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>De</TableCell>
                <TableCell>Para</TableCell>
                <TableCell>Observações</TableCell>
                <TableCell>Quando</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(statusHistoryQuery.data ?? []).map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {entry.fromStatus ? PURCHASE_QUOTATION_STATUS_LABELS[entry.fromStatus] : '—'}
                  </TableCell>
                  <TableCell>{PURCHASE_QUOTATION_STATUS_LABELS[entry.toStatus]}</TableCell>
                  <TableCell>{entry.notes ?? '—'}</TableCell>
                  <TableCell>{formatDateTime(entry.changedAt)}</TableCell>
                </TableRow>
              ))}
              {(statusHistoryQuery.data?.length ?? 0) === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary" py={1}>
                      Sem histórico registrado.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        )}
      </Paper>

      <Dialog open={inviteDialog} onClose={() => setInviteDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Convidar fornecedores</DialogTitle>
        <DialogContent>
          <TextField
            label="IDs de fornecedores (separados por vírgula)"
            value={inviteSupplierIds}
            onChange={(e) => setInviteSupplierIds(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInviteDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void submitInvite()} disabled={busy}>
            Convidar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(responseDialogSupplierId)}
        onClose={() => setResponseDialogSupplierId(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Registrar resposta do fornecedor</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} mt={1} mb={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Condição de pagamento"
                fullWidth
                value={responseForm.paymentCondition}
                onChange={(e) =>
                  setResponseForm((prev) => ({ ...prev, paymentCondition: e.target.value }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Prazo de entrega (dias)"
                fullWidth
                value={responseForm.leadTimeDays}
                onChange={(e) => setResponseForm((prev) => ({ ...prev, leadTimeDays: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Válido até"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={responseForm.validUntil}
                onChange={(e) => setResponseForm((prev) => ({ ...prev, validUntil: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Frete"
                fullWidth
                value={responseForm.freightAmount}
                onChange={(e) => setResponseForm((prev) => ({ ...prev, freightAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Impostos"
                fullWidth
                value={responseForm.taxAmount}
                onChange={(e) => setResponseForm((prev) => ({ ...prev, taxAmount: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Desconto"
                fullWidth
                value={responseForm.discountAmount}
                onChange={(e) =>
                  setResponseForm((prev) => ({ ...prev, discountAmount: e.target.value }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Observações"
                fullWidth
                multiline
                minRows={2}
                value={responseForm.notes}
                onChange={(e) => setResponseForm((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle1" gutterBottom>
            Preços por item
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>Preço unit.</TableCell>
                <TableCell>Qtd disponível</TableCell>
                <TableCell>Prazo (dias)</TableCell>
                <TableCell>Marca</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {responseItems.map((item, idx) => (
                <TableRow key={item.quotationItemId}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={item.unitPrice}
                      onChange={(e) =>
                        setResponseItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, unitPrice: e.target.value } : row)),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={item.quantityAvailable}
                      onChange={(e) =>
                        setResponseItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, quantityAvailable: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={item.leadTimeDays}
                      onChange={(e) =>
                        setResponseItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, leadTimeDays: e.target.value } : row)),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={item.brandOffered}
                      onChange={(e) =>
                        setResponseItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, brandOffered: e.target.value } : row)),
                        )
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResponseDialogSupplierId(null)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void submitResponse()} disabled={busy}>
            Salvar resposta
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={selectDialog} onClose={() => setSelectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Selecionar itens vencedores</DialogTitle>
        <DialogContent>
          <FormControlLabel
            control={
              <Checkbox
                checked={autoSelectLowest}
                onChange={(e) => setAutoSelectLowest(e.target.checked)}
              />
            }
            label="Selecionar automaticamente pelo menor preço (decisão da API)"
          />
          {!autoSelectLowest ? (
            <Stack spacing={2} mt={1}>
              <Typography color="text.secondary">
                Informe, para cada item, o ID da resposta vencedora (visível no mapa comparativo) e a
                quantidade selecionada.
              </Typography>
              {quotation.items.map((item) => (
                <Stack key={item.id} direction="row" spacing={1}>
                  <TextField
                    label={`ID da resposta — ${item.description}`}
                    size="small"
                    fullWidth
                    value={selections[item.id]?.responseItemId ?? ''}
                    onChange={(e) =>
                      setSelections((prev) => ({
                        ...prev,
                        [item.id]: {
                          responseItemId: e.target.value,
                          quantitySelected: prev[item.id]?.quantitySelected ?? '',
                        },
                      }))
                    }
                  />
                  <TextField
                    label="Qtd"
                    size="small"
                    sx={{ width: 120 }}
                    value={selections[item.id]?.quantitySelected ?? ''}
                    onChange={(e) =>
                      setSelections((prev) => ({
                        ...prev,
                        [item.id]: {
                          responseItemId: prev[item.id]?.responseItemId ?? '',
                          quantitySelected: e.target.value,
                        },
                      }))
                    }
                  />
                </Stack>
              ))}
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={() => void submitSelection()} disabled={busy}>
            Confirmar seleção
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={generateDialog} onClose={() => setGenerateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Gerar pedido(s) de compra</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Typography color="text.secondary">
              Será gerado um pedido de compra por fornecedor selecionado. Totais são calculados pela API.
            </Typography>
            <TextField
              label="Depósito de destino (warehouseId)"
              fullWidth
              required
              value={generateWarehouseId}
              onChange={(e) => setGenerateWarehouseId(e.target.value)}
            />
            <TextField
              label="Previsão de entrega"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={generateExpectedDate}
              onChange={(e) => setGenerateExpectedDate(e.target.value)}
            />
            <TextField
              label="Observações"
              fullWidth
              multiline
              minRows={2}
              value={generateNotes}
              onChange={(e) => setGenerateNotes(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGenerateDialog(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="contained" color="secondary" onClick={() => void submitGenerate()} disabled={busy}>
            Gerar pedido(s)
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Cancelar cotação de compra</DialogTitle>
        <DialogContent>
          <TextField
            label="Motivo (opcional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmCancel(false)} disabled={busy}>
            Voltar
          </Button>
          <Button
            variant="contained"
            color="warning"
            disabled={busy || cancelMutation.isPending}
            onClick={() =>
              void run(async () => {
                await cancelMutation.mutateAsync({
                  id: quotation.id,
                  reason: cancelReason.trim() || undefined,
                });
                setConfirmCancel(false);
              }, 'Cotação de compra cancelada')
            }
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
