import EditIcon from '@mui/icons-material/Edit';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PrintIcon from '@mui/icons-material/Print';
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
import { formatDateTime } from '@/inventory/inventoryLabels';
import { PURCHASE_RECEIPT_STATUS_LABELS } from '@/purchaseReceipts/types';
import { usePurchaseReceiptsQuery } from '@/purchaseReceipts/usePurchaseReceipts';
import { purchaseOrdersApi } from '@/purchaseOrders/purchaseOrdersApi';
import {
  PURCHASE_ORDER_STATUS_LABELS,
  type PurchaseOrder,
} from '@/purchaseOrders/types';
import {
  useApprovePurchaseOrderMutation,
  useCancelPurchaseOrderMutation,
  usePurchaseOrderQuery,
  usePurchaseOrderStatusHistoryQuery,
  useSendPurchaseOrderMutation,
} from '@/purchaseOrders/usePurchaseOrders';
import { PERMISSIONS } from '@/types/permissions';
import { formatMoney, formatQuantity } from '@/utils/format';

function OrderTotals({ order }: { order: PurchaseOrder }) {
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
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Impostos</Typography>
        <Typography>{formatMoney(order.taxAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Seguro</Typography>
        <Typography>{formatMoney(order.insuranceAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography color="text.secondary">Despesas</Typography>
        <Typography>{formatMoney(order.expenseAmount)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between" pt={1}>
        <Typography fontWeight={700}>Total (API)</Typography>
        <Chip label={formatMoney(order.totalAmount)} color="primary" sx={{ fontWeight: 700 }} />
      </Stack>
    </Stack>
  );
}

function canReceiveOrder(order: PurchaseOrder): boolean {
  return (
    order.status === 'APPROVED' || order.status === 'PARTIAL' || order.status === 'SENT'
  );
}

export function PurchaseOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = usePurchaseOrderQuery(id);
  const statusHistoryQuery = usePurchaseOrderStatusHistoryQuery(id);
  const receiptsQuery = usePurchaseReceiptsQuery({
    purchaseOrderId: id,
    size: 20,
  });
  const send = useSendPurchaseOrderMutation();
  const approve = useApprovePurchaseOrderMutation();
  const cancel = useCancelPurchaseOrderMutation();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

  if (query.isLoading) return <PageLoader label="Carregando pedido de compra..." />;
  if (query.isError || !query.data) {
    return <Alert severity="error">Pedido de compra não encontrado ou indisponível.</Alert>;
  }

  const order = query.data;

  const onPrint = async () => {
    if (!id) return;
    try {
      await purchaseOrdersApi.printData(id);
      window.print();
    } catch (error) {
      showError(error);
    }
  };

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      showMessage(success, 'success');
      await query.refetch();
      await statusHistoryQuery.refetch();
      await receiptsQuery.refetch();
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
              <Chip label={PURCHASE_ORDER_STATUS_LABELS[order.status]} color="primary" />
              <Chip label={`Loja ${order.storeCode}`} variant="outlined" />
              <Chip label={`Depósito ${order.warehouseCode}`} variant="outlined" />
              {order.destinationStoreCode ? (
                <Chip label={`Destino ${order.destinationStoreCode}`} variant="outlined" />
              ) : null}
              {order.revisionNumber > 0 ? (
                <Chip label={`Revisão ${order.revisionNumber}`} variant="outlined" />
              ) : null}
            </Stack>
            <Typography color="text.secondary">
              Fornecedor: {order.supplierName}
              {order.buyerName ? ` · Comprador: ${order.buyerName}` : ''}
              {order.expectedDate ? ` · Previsão: ${order.expectedDate}` : ''}
              {order.purchaseQuotationNumber
                ? ` · Cotação de origem: ${order.purchaseQuotationNumber}`
                : ''}
            </Typography>
            <Typography color="text.secondary">
              {order.paymentCondition ? `Pagamento: ${order.paymentCondition}` : ''}
              {order.carrierName ? ` · Transportadora: ${order.carrierName}` : ''}
              {order.freightModality ? ` · Frete: ${order.freightModality}` : ''}
            </Typography>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/purchase-orders" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.PURCHASE_READ}>
              <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => void onPrint()}>
                Imprimir
              </Button>
            </CanAccess>
            {order.canEdit ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_UPDATE}>
                <Button
                  component={RouterLink}
                  to={`/purchase-orders/${order.id}/edit`}
                  variant="contained"
                  startIcon={<EditIcon />}
                >
                  Editar
                </Button>
              </CanAccess>
            ) : null}

            {order.canSend ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_UPDATE}>
                <Button
                  variant="outlined"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await send.mutateAsync(order.id);
                    }, 'Pedido enviado ao fornecedor')
                  }
                >
                  Enviar
                </Button>
              </CanAccess>
            ) : null}

            {order.canApprove ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_APPROVE}>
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
              </CanAccess>
            ) : null}

            {canReceiveOrder(order) ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_RECEIVE}>
                <Button
                  component={RouterLink}
                  to={`/purchase-orders/${order.id}/receive`}
                  variant="contained"
                  color="secondary"
                  startIcon={<LocalShippingIcon />}
                >
                  Receber (rápido)
                </Button>
                <Button
                  component={RouterLink}
                  to={`/purchase-orders/${order.id}/receive/draft`}
                  variant="outlined"
                  color="secondary"
                >
                  Novo recebimento (inspeção)
                </Button>
              </CanAccess>
            ) : null}

            {order.canCancel ? (
              <CanAccess permission={PERMISSIONS.PURCHASE_CANCEL}>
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
              <TableCell align="right">Qtd pedida</TableCell>
              <TableCell align="right">Qtd recebida</TableCell>
              <TableCell align="right">Custo unit.</TableCell>
              <TableCell align="right">Total linha (API)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.lineNumber}</TableCell>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityOrdered)}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantityReceived)}</TableCell>
                <TableCell align="right">{formatMoney(item.unitCost)}</TableCell>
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
                    {entry.fromStatus ? PURCHASE_ORDER_STATUS_LABELS[entry.fromStatus] : '—'}
                  </TableCell>
                  <TableCell>{PURCHASE_ORDER_STATUS_LABELS[entry.toStatus]}</TableCell>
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

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Recebimentos
        </Typography>
        {receiptsQuery.isLoading ? (
          <PageLoader label="Carregando recebimentos..." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Número</TableCell>
                <TableCell>Data</TableCell>
                <TableCell>NF</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Recebido por</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(receiptsQuery.data?.data ?? []).map((receipt) => (
                <TableRow
                  key={receipt.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/purchase-receipts/${receipt.id}`)}
                >
                  <TableCell>{receipt.receiptNumber}</TableCell>
                  <TableCell>{receipt.receiptDate}</TableCell>
                  <TableCell>{receipt.invoiceNumber ?? '—'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={PURCHASE_RECEIPT_STATUS_LABELS[receipt.status] ?? receipt.status}
                    />
                  </TableCell>
                  <TableCell>{receipt.receivedByName ?? '—'}</TableCell>
                </TableRow>
              ))}
              {(receiptsQuery.data?.data?.length ?? 0) === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="text.secondary" py={1}>
                      Nenhum recebimento registrado.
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
        title="Cancelar pedido de compra"
        description="Confirma o cancelamento? A decisão é processada pela API."
        confirmLabel="Cancelar pedido"
        loading={cancel.isPending}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() =>
          void run(async () => {
            await cancel.mutateAsync({ id: order.id });
            setConfirmCancel(false);
          }, 'Pedido de compra cancelado')
        }
      />
    </Stack>
  );
}
