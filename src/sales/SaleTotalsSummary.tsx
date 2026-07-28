import { Chip, Stack, Typography } from '@mui/material';
import type { Sale } from '@/sales/types';
import { formatMoney } from '@/utils/format';

/** Exibe totais oficiais retornados pela API — sem recalcular no front. */
export function SaleTotalsSummary({ sale }: { sale: Sale }) {
  return (
    <Stack spacing={1} data-testid="sale-totals-summary">
      <Row label="Subtotal" value={formatMoney(sale.subtotal)} />
      <Row label="Desconto" value={formatMoney(sale.discountAmount)} />
      <Row label="Acréscimo" value={formatMoney(sale.surchargeAmount)} />
      <Row label="Frete" value={formatMoney(sale.freightAmount)} />
      <Stack direction="row" justifyContent="space-between" alignItems="center" pt={1}>
        <Typography fontWeight={700}>Total (API)</Typography>
        <Chip label={formatMoney(sale.totalAmount)} color="primary" sx={{ fontWeight: 700 }} />
      </Stack>
    </Stack>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" gap={2}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography>{value}</Typography>
    </Stack>
  );
}
