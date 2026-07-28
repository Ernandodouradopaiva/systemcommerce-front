import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FormPageShell } from '@/components/FormPageShell';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { movementTypeLabel } from '@/inventory/inventoryLabels';
import {
  useAdjustmentReasonsQuery,
  useRegisterAdjustmentMutation,
} from '@/inventory/useInventory';
import { useProductsQuery } from '@/products/useProducts';
import { applyApiFieldErrors } from '@/utils/formErrors';
import { blankToNull } from '@/utils/masks';

const schema = z
  .object({
    productId: z.string().min(1, 'Selecione o produto'),
    quantity: z.coerce
      .number({ invalid_type_error: 'Informe a quantidade' })
      .gt(0, 'Quantidade deve ser maior que zero'),
    type: z.enum(['ADJUSTMENT_POSITIVE', 'ADJUSTMENT_NEGATIVE', 'CORRECTION'], {
      required_error: 'Selecione o tipo',
    }),
    effect: z.enum(['INCREASE', 'DECREASE']).optional(),
    reasonId: z.string().min(1, 'Selecione o motivo'),
    observation: z.string().optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'CORRECTION' && !data.effect) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['effect'],
        message: 'Correção exige o efeito (aumento ou redução)',
      });
    }
  });

type FormValues = z.infer<typeof schema>;

export function InventoryAdjustmentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showMessage } = useGlobalError();
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);

  const productsQuery = useProductsQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const reasonsQuery = useAdjustmentReasonsQuery(true);
  const adjustmentMutation = useRegisterAdjustmentMutation();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productId: searchParams.get('productId') ?? '',
      quantity: 1,
      type: 'ADJUSTMENT_POSITIVE',
      effect: undefined,
      reasonId: '',
      observation: '',
    },
  });

  const selectedType = useWatch({ control, name: 'type' });

  useEffect(() => {
    if (reasonsQuery.isError) {
      setFormError('Não foi possível carregar os motivos de ajuste.');
    }
  }, [reasonsQuery.isError]);

  const productLabel = useMemo(() => {
    if (!pendingValues) {
      return '';
    }
    const product = (productsQuery.data?.data ?? []).find((item) => item.id === pendingValues.productId);
    return product ? `${product.sku} — ${product.name}` : pendingValues.productId;
  }, [pendingValues, productsQuery.data]);

  const reasonLabel = useMemo(() => {
    if (!pendingValues) {
      return '';
    }
    const reason = (reasonsQuery.data ?? []).find((item) => item.id === pendingValues.reasonId);
    return reason?.description ?? pendingValues.reasonId;
  }, [pendingValues, reasonsQuery.data]);

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setPendingValues(values);
  });

  const confirmAdjustment = async () => {
    if (!pendingValues) {
      return;
    }
    try {
      const created = await adjustmentMutation.mutateAsync({
        productId: pendingValues.productId,
        quantity: pendingValues.quantity,
        type: pendingValues.type,
        effect: pendingValues.type === 'CORRECTION' ? pendingValues.effect : undefined,
        reasonId: pendingValues.reasonId,
        observation: blankToNull(pendingValues.observation),
      });
      showMessage('Ajuste registrado pela API', 'success');
      setPendingValues(null);
      navigate(`/inventory/products/${created.productId}`);
    } catch (error) {
      const message = applyApiFieldErrors(error, setError);
      setFormError(message);
      setPendingValues(null);
    }
  };

  return (
    <>
      <FormPageShell
        title="Ajuste de estoque"
        description="Ajustes exigem motivo e confirmação. Autorização de estoque negativo e saldo final ficam na API."
        formError={formError}
        cancelTo="/inventory"
        submitLabel="Continuar"
        submitting={isSubmitting}
        onSubmit={onSubmit}
      >
        <Alert severity="warning">
          Confirme antes de enviar. Movimentações confirmadas não podem ser editadas pelo front.
        </Alert>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <FormControl fullWidth error={Boolean(errors.productId)}>
              <InputLabel id="adj-product-label">Produto</InputLabel>
              <Controller
                name="productId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="adj-product-label"
                    label="Produto"
                    inputProps={{ 'aria-label': 'Produto do ajuste' }}
                  >
                    <MenuItem value="">Selecione</MenuItem>
                    {(productsQuery.data?.data ?? []).map((product) => (
                      <MenuItem key={product.id} value={product.id}>
                        {product.sku} — {product.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
              {errors.productId ? <FormHelperText>{errors.productId.message}</FormHelperText> : null}
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              type="number"
              label="Quantidade"
              inputProps={{ min: 0.001, step: '0.001', 'aria-label': 'Quantidade do ajuste' }}
              error={Boolean(errors.quantity)}
              helperText={errors.quantity?.message}
              {...register('quantity')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth error={Boolean(errors.type)}>
              <InputLabel id="adj-type-label">Tipo</InputLabel>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="adj-type-label"
                    label="Tipo"
                    inputProps={{ 'aria-label': 'Tipo de ajuste' }}
                  >
                    <MenuItem value="ADJUSTMENT_POSITIVE">Ajuste positivo</MenuItem>
                    <MenuItem value="ADJUSTMENT_NEGATIVE">Ajuste negativo</MenuItem>
                    <MenuItem value="CORRECTION">Correção</MenuItem>
                  </Select>
                )}
              />
              {errors.type ? <FormHelperText>{errors.type.message}</FormHelperText> : null}
            </FormControl>
          </Grid>
          {selectedType === 'CORRECTION' ? (
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={Boolean(errors.effect)}>
                <InputLabel id="adj-effect-label">Efeito</InputLabel>
                <Controller
                  name="effect"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      value={field.value ?? ''}
                      labelId="adj-effect-label"
                      label="Efeito"
                      inputProps={{ 'aria-label': 'Efeito da correção' }}
                    >
                      <MenuItem value="">Selecione</MenuItem>
                      <MenuItem value="INCREASE">Aumento</MenuItem>
                      <MenuItem value="DECREASE">Redução</MenuItem>
                    </Select>
                  )}
                />
                {errors.effect ? <FormHelperText>{errors.effect.message}</FormHelperText> : null}
              </FormControl>
            </Grid>
          ) : null}
          <Grid size={{ xs: 12, sm: selectedType === 'CORRECTION' ? 12 : 6 }}>
            <FormControl fullWidth error={Boolean(errors.reasonId)}>
              <InputLabel id="adj-reason-label">Motivo</InputLabel>
              <Controller
                name="reasonId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="adj-reason-label"
                    label="Motivo"
                    inputProps={{ 'aria-label': 'Motivo do ajuste' }}
                  >
                    <MenuItem value="">Selecione</MenuItem>
                    {(reasonsQuery.data ?? []).map((reason) => (
                      <MenuItem key={reason.id} value={reason.id}>
                        {reason.description}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
              {errors.reasonId ? <FormHelperText>{errors.reasonId.message}</FormHelperText> : null}
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Observação"
              {...register('observation')}
            />
          </Grid>
        </Grid>
      </FormPageShell>

      <ConfirmDialog
        open={pendingValues !== null}
        title="Confirmar ajuste"
        description={
          pendingValues
            ? `Enviar à API: ${productLabel}, ${movementTypeLabel(pendingValues.type)}, quantidade ${
                pendingValues.quantity
              }, motivo “${reasonLabel}”. O saldo resultante será o informado na resposta.`
            : ''
        }
        confirmLabel="Confirmar ajuste"
        loading={adjustmentMutation.isPending}
        onCancel={() => setPendingValues(null)}
        onConfirm={() => void confirmAdjustment()}
      />
    </>
  );
}
