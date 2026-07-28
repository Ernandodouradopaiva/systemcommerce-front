import { Button, FormControl, Grid, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PERMISSIONS } from '@/types/permissions';
import { ROUNDING_MODE_LABELS, type RoundingModeOption } from '@/uom/types';
import { useProductUnitQuery, useUnitsOfMeasureQuery, useUpsertProductUnitMutation } from '@/uom/useUom';

type Props = {
  productId: string;
};

type FormState = {
  stockUnitId: string;
  purchaseUnitId: string;
  salesUnitId: string;
  purchaseToStockFactor: string;
  salesToStockFactor: string;
  roundingMode: RoundingModeOption;
};

const emptyForm: FormState = {
  stockUnitId: '',
  purchaseUnitId: '',
  salesUnitId: '',
  purchaseToStockFactor: '1',
  salesToStockFactor: '1',
  roundingMode: 'HALF_UP',
};

export function ProductUnitsPanel({ productId }: Props) {
  const { showError, showMessage } = useGlobalError();
  const unitsQuery = useUnitsOfMeasureQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const productUnitQuery = useProductUnitQuery(productId);
  const upsertMutation = useUpsertProductUnitMutation();
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    if (productUnitQuery.data) {
      setForm({
        stockUnitId: productUnitQuery.data.stockUnitId,
        purchaseUnitId: productUnitQuery.data.purchaseUnitId,
        salesUnitId: productUnitQuery.data.salesUnitId,
        purchaseToStockFactor: String(productUnitQuery.data.purchaseToStockFactor),
        salesToStockFactor: String(productUnitQuery.data.salesToStockFactor),
        roundingMode: productUnitQuery.data.roundingMode,
      });
    }
  }, [productUnitQuery.data]);

  const units = unitsQuery.data?.data ?? [];

  const onSave = async () => {
    try {
      await upsertMutation.mutateAsync({
        productId,
        payload: {
          stockUnitId: form.stockUnitId,
          purchaseUnitId: form.purchaseUnitId,
          salesUnitId: form.salesUnitId,
          purchaseToStockFactor: Number(form.purchaseToStockFactor),
          salesToStockFactor: Number(form.salesToStockFactor),
          roundingMode: form.roundingMode,
        },
      });
      showMessage('Unidades do produto atualizadas com sucesso', 'success');
    } catch (error) {
      showError(error);
    }
  };

  if (unitsQuery.isLoading || productUnitQuery.isLoading) {
    return <InlineLoader label="Carregando unidades do produto..." />;
  }

  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">
        Unidade de estoque, compra e venda do produto, com fatores de conversão calculados pela API.
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id="pu-stock">Unidade de estoque</InputLabel>
            <Select
              labelId="pu-stock"
              label="Unidade de estoque"
              value={form.stockUnitId}
              onChange={(e) => setForm((p) => ({ ...p, stockUnitId: e.target.value }))}
            >
              {units.map((unit) => (
                <MenuItem key={unit.id} value={unit.id}>
                  {unit.code} — {unit.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id="pu-purchase">Unidade de compra</InputLabel>
            <Select
              labelId="pu-purchase"
              label="Unidade de compra"
              value={form.purchaseUnitId}
              onChange={(e) => setForm((p) => ({ ...p, purchaseUnitId: e.target.value }))}
            >
              {units.map((unit) => (
                <MenuItem key={unit.id} value={unit.id}>
                  {unit.code} — {unit.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id="pu-sales">Unidade de venda</InputLabel>
            <Select
              labelId="pu-sales"
              label="Unidade de venda"
              value={form.salesUnitId}
              onChange={(e) => setForm((p) => ({ ...p, salesUnitId: e.target.value }))}
            >
              {units.map((unit) => (
                <MenuItem key={unit.id} value={unit.id}>
                  {unit.code} — {unit.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            label="Fator compra → estoque"
            type="number"
            value={form.purchaseToStockFactor}
            onChange={(e) => setForm((p) => ({ ...p, purchaseToStockFactor: e.target.value }))}
            fullWidth
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            label="Fator venda → estoque"
            type="number"
            value={form.salesToStockFactor}
            onChange={(e) => setForm((p) => ({ ...p, salesToStockFactor: e.target.value }))}
            fullWidth
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id="pu-rounding">Arredondamento</InputLabel>
            <Select
              labelId="pu-rounding"
              label="Arredondamento"
              value={form.roundingMode}
              onChange={(e) =>
                setForm((p) => ({ ...p, roundingMode: e.target.value as RoundingModeOption }))
              }
            >
              {Object.entries(ROUNDING_MODE_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.PRODUCT_UPDATE}>
          <Button
            variant="contained"
            disabled={
              !form.stockUnitId ||
              !form.purchaseUnitId ||
              !form.salesUnitId ||
              upsertMutation.isPending
            }
            onClick={() => void onSave()}
          >
            Salvar unidades
          </Button>
        </CanAccess>
      </Stack>
    </Stack>
  );
}
