import { Box, Divider, Stack, Typography } from '@mui/material';
import { POS_SALE_STATUS_LABEL } from '@/pos/posLabels';
import type { PosSale } from '@/pos/types';
import { formatMoney } from '@/utils/format';

type PosSummaryProps = {
  sale: PosSale | null;
};

function Row({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2}>
      <Typography variant="body2" color={emphasize ? 'inherit' : 'text.secondary'}>
        {label}
      </Typography>
      <Typography
        variant={emphasize ? 'h4' : 'body1'}
        fontWeight={emphasize ? 700 : 600}
        sx={emphasize ? { fontFamily: '"Source Serif 4", Georgia, serif' } : undefined}
      >
        {value}
      </Typography>
    </Stack>
  );
}

/** Exibe somente valores oficiais do SaleResponse da API. */
export function PosSummary({ sale }: PosSummaryProps) {
  const itemCount = sale?.items.length ?? 0;

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        p: 2,
        minWidth: { md: 280 },
      }}
      data-testid="pos-summary"
    >
      <Typography variant="overline" color="text.secondary">
        Resumo oficial
      </Typography>
      <Stack spacing={1.25} mt={1}>
        <Row label="Itens" value={sale ? String(itemCount) : '—'} />
        <Row label="Subtotal" value={formatMoney(sale?.subtotal)} />
        <Row label="Descontos" value={formatMoney(sale?.discountAmount)} />
        <Row label="Acréscimos" value={formatMoney(sale?.surchargeAmount)} />
        <Divider />
        <Row label="Total" value={formatMoney(sale?.totalAmount)} emphasize />
        <Divider />
        <Row label="Cliente" value={sale?.customerName || 'Não identificado'} />
        <Row
          label="Status"
          value={sale ? POS_SALE_STATUS_LABEL[sale.status] ?? sale.status : '—'}
        />
        {sale?.saleNumber ? <Row label="Venda" value={sale.saleNumber} /> : null}
      </Stack>
    </Box>
  );
}
