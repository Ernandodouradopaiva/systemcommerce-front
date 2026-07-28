import PrintIcon from '@mui/icons-material/Print';
import { Alert, Box, Button, Divider, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { quotesApi } from '@/quotes/quotesApi';
import { QUOTE_STATUS_LABELS } from '@/quotes/types';
import type { QuotePdfData } from '@/quotes/types';
import { formatMoney, formatQuantity } from '@/utils/format';

/** Página dedicada de impressão/PDF do orçamento — dados oficiais vindos de /pdf-data. */
export function QuotePdfPage() {
  const { id } = useParams();
  const { showError } = useGlobalError();
  const [data, setData] = useState<QuotePdfData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    quotesApi
      .pdfData(id)
      .then((response) => {
        if (active) setData(response.data.data);
      })
      .catch((err) => {
        if (active) {
          setError(true);
          showError(err);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, showError]);

  if (loading) return <PageLoader label="Carregando dados do PDF..." />;
  if (error || !data) return <Alert severity="error">Não foi possível carregar os dados do PDF.</Alert>;

  const { quote } = data;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end" className="quote-pdf-no-print">
        <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>
          Imprimir / salvar PDF
        </Button>
      </Stack>

      <Paper sx={{ p: 4 }}>
        <Stack spacing={0.5} mb={2}>
          <Typography variant="h5" fontWeight={700}>
            {data.organizationLegalName ?? 'Orçamento'}
          </Typography>
          <Typography color="text.secondary">
            {data.organizationDocument ? `Documento: ${data.organizationDocument}` : null}
          </Typography>
          <Typography color="text.secondary">
            Loja: {data.storeName ?? quote.storeCode}
            {data.storeDocument ? ` — ${data.storeDocument}` : ''}
          </Typography>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={2} mb={2}>
          <Box>
            <Typography variant="h6">Orçamento {quote.quoteNumber}</Typography>
            <Typography color="text.secondary">
              Status: {QUOTE_STATUS_LABELS[quote.status]}
            </Typography>
            <Typography color="text.secondary">Cliente: {quote.customerName ?? '—'}</Typography>
            <Typography color="text.secondary">Vendedor: {quote.sellerName ?? '—'}</Typography>
          </Box>
          <Box>
            {quote.validUntil ? (
              <Typography color="text.secondary">Validade: {quote.validUntil}</Typography>
            ) : null}
            {quote.paymentCondition ? (
              <Typography color="text.secondary">
                Condição de pagamento: {quote.paymentCondition}
              </Typography>
            ) : null}
            {quote.carrierName ? (
              <Typography color="text.secondary">Transportadora: {quote.carrierName}</Typography>
            ) : null}
          </Box>
        </Stack>

        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Produto</TableCell>
              <TableCell align="right">Qtd</TableCell>
              <TableCell align="right">Preço unit.</TableCell>
              <TableCell align="right">Desconto</TableCell>
              <TableCell align="right">Total linha</TableCell>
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
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Stack spacing={1} sx={{ maxWidth: 320, ml: 'auto' }}>
          <Stack direction="row" justifyContent="space-between">
            <Typography color="text.secondary">Subtotal</Typography>
            <Typography>{formatMoney(quote.subtotalAmount)}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <Typography color="text.secondary">Desconto</Typography>
            <Typography>{formatMoney(quote.discountAmount)}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <Typography color="text.secondary">Frete</Typography>
            <Typography>{formatMoney(quote.freightAmount)}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <Typography color="text.secondary">Acréscimo</Typography>
            <Typography>{formatMoney(quote.surchargeAmount)}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between" pt={1}>
            <Typography fontWeight={700}>Total</Typography>
            <Typography fontWeight={700}>{formatMoney(quote.totalAmount)}</Typography>
          </Stack>
        </Stack>

        {quote.notes ? (
          <Typography mt={3} color="text.secondary">
            Observações: {quote.notes}
          </Typography>
        ) : null}
      </Paper>
    </Stack>
  );
}
