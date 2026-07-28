import EditIcon from '@mui/icons-material/Edit';
import {
  Alert,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { SALES_ORDER_STATUS_LABELS, SALES_ORDER_BILLING_EVENT_LABELS, type SalesOrder } from '@/salesOrders/types';
import {
  useApproveSalesOrderMutation,
  useCancelSalesOrderMutation,
  useDeliverSalesOrderMutation,
  useGenerateSaleFromOrderMutation,
  useInvoiceSalesOrderMutation,
  useMarkPickedSalesOrderMutation,
  useSalesOrderBillingHistoryQuery,
  useSalesOrderQuery,
  useStartPickingSalesOrderMutation,
  useSubmitSalesOrderApprovalMutation,
} from '@/salesOrders/useSalesOrders';
import { PERMISSIONS } from '@/types/permissions';
import { formatDateTime } from '@/inventory/inventoryLabels';
import { formatMoney, formatQuantity } from '@/utils/format';

function OrderTotals({ order }: { order: SalesOrder }) {
  return (
    <Stack spacing={1} sx={{ maxWidth: 320, ml: 'auto' }}>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Subtotal</Typography>
        <Typography>{formatMoney(order.subtotalAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Desconto</Typography>
        <Typography>{formatMoney(order.discountAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Frete</Typography>
        <Typography>{formatMoney(order.freightAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between" pt={1}>
        <Typography fontWeight={700}>Total (API)</Typography>
        <Chip label={formatMoney(order.totalAmount)} color="primary" sx={{ fontWeight: 700 }} />
      </Stack>
    </Stack>
  );
}

export function SalesOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = useSalesOrderQuery(id);
  const billingHistoryQuery = useSalesOrderBillingHistoryQuery(id);
  const submitApproval = useSubmitSalesOrderApprovalMutation();
  const approve = useApproveSalesOrderMutation();
  const startPicking = useStartPickingSalesOrderMutation();
  const markPicked = useMarkPickedSalesOrderMutation();
  const invoice = useInvoiceSalesOrderMutation();
  const deliver = useDeliverSalesOrderMutation();
  const cancel = useCancelSalesOrderMutation();
  const generateSale = useGenerateSaleFromOrderMutation();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

  if (query.isLoading) return <PageLoader label="Carregando pedido..." />;
  if (query.isError || !query.data) {
    return <Alert severity="error">Pedido não encontrado ou indisponível.</Alert>;
  }

  const order = query.data;

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showMessage(success, 'success');
      await query.refetch();
      await billingHistoryQuery.refetch();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          gap={2}
          mb={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">Pedido {order.orderNumber}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={SALES_ORDER_STATUS_LABELS[order.status]} color="primary" />
              <Chip label={`Loja ${order.storeCode}`} variant="outlined" />
              {order.warehouseCode ? (
                <Chip label={`Depósito ${order.warehouseCode}`} variant="outlined" />
              ) : null}
            </Stack>
            <Typography color="text.secondary">
              Cliente: {order.customerName ?? '—'} · Vendedor: {order.sellerName ?? '—'}
              {order.carrierName ? ` · Transportadora: ${order.carrierName}` : ''}
            </Typography>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/sales-orders" variant="outlined">
              Voltar
            </Button>
            {order.canEdit ? (
              <CanAccess permission={PERMISSIONS.SALES_ORDER_UPDATE}>
                <Button
                  component={RouterLink}
                  to={`/sales-orders/${order.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Editar
                </Button>
              </CanAccess>
            ) : null}

            <CanAccess permission={PERMISSIONS.SALES_ORDER_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await submitApproval.mutateAsync(order.id);
                  }, 'Enviado para aprovação')
                }
              >
                Enviar aprovação
              </Button>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await approve.mutateAsync(order.id);
                  }, 'Pedido aprovado')
                }
              >
                Aprovar
              </Button>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await startPicking.mutateAsync(order.id);
                  }, 'Separação iniciada')
                }
              >
                Iniciar separação
              </Button>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await markPicked.mutateAsync(order.id);
                  }, 'Marcado como separado')
                }
              >
                Separado
              </Button>
            </CanAccess>

            <CanAccess
              anyOf={[PERMISSIONS.SALES_ORDER_BILL, PERMISSIONS.SALES_ORDER_UPDATE]}
            >
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await invoice.mutateAsync(order.id);
                  }, 'Pedido faturado')
                }
              >
                Faturar
              </Button>
            </CanAccess>

            <CanAccess permission={PERMISSIONS.SALES_ORDER_UPDATE}>
              <Button
                variant="outlined"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await deliver.mutateAsync(order.id);
                  }, 'Pedido entregue')
                }
              >
                Entregar
              </Button>
            </CanAccess>

            {order.canGenerateSale ? (
              <CanAccess permission={PERMISSIONS.SALES_ORDER_GENERATE_SALE}>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const sale = await generateSale.mutateAsync(order.id);
                      navigate(`/sales/${sale.id}`);
                    }, 'Venda gerada a partir do pedido')
                  }
                >
                  Gerar venda
                </Button>
              </CanAccess>
            ) : null}

            {order.canCancel ? (
              <CanAccess permission={PERMISSIONS.SALES_ORDER_CANCEL}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmCancel(true)}>
                  Cancelar
                </Button>
              </CanAccess>
            ) : null}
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
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantity)}</TableCell>
                <TableCell align="right">{formatMoney(item.unitPrice)}</TableCell>
                <TableCell align="right">{formatMoney(item.discountAmount)}</TableCell>
                <TableCell align="right">{formatMoney(item.lineTotal)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <OrderTotals order={order} />

        {order.notes ? (
          <Typography mt={2} color="text.secondary">
            Observações: {order.notes}
          </Typography>
        ) : null}
        {order.generatedSaleId ? (
          <Typography mt={1}>
            Venda gerada:{' '}
            <Button component={RouterLink} to={`/sales/${order.generatedSaleId}`} size="small">
              Abrir venda
            </Button>
          </Typography>
        ) : null}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Histórico de faturamento
        </Typography>
        {billingHistoryQuery.isLoading ? (
          <PageLoader label="Carregando histórico de faturamento..." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Evento</TableCell>
                <TableCell>Observações</TableCell>
                <TableCell>Venda</TableCell>
                <TableCell>Quando</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(billingHistoryQuery.data ?? []).map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {SALES_ORDER_BILLING_EVENT_LABELS[
                      entry.eventType as keyof typeof SALES_ORDER_BILLING_EVENT_LABELS
                    ] ?? entry.eventType}
                  </TableCell>
                  <TableCell>{entry.notes ?? '—'}</TableCell>
                  <TableCell>
                    {entry.saleId ? (
                      <Button component={RouterLink} to={`/sales/${entry.saleId}`} size="small">
                        Abrir venda
                      </Button>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>{formatDateTime(entry.occurredAt)}</TableCell>
                </TableRow>
              ))}
              {(billingHistoryQuery.data?.length ?? 0) === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary" py={1}>
                      Nenhum evento de faturamento registrado.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        )}
      </Paper>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancelar pedido"
        description="Confirma o cancelamento? A decisão é processada pela API."
        confirmLabel="Cancelar pedido"
        loading={cancel.isPending}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() =>
          void run(async () => {
            await cancel.mutateAsync({ id: order.id });
            setConfirmCancel(false);
          }, 'Pedido cancelado')
        }
      />
    </Stack>
  );
}
