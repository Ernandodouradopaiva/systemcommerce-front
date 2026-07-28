import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FormPageShell } from '@/components/FormPageShell';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { useRegisterEntryMutation } from '@/inventory/useInventory';
import { useProductsQuery } from '@/products/useProducts';
import { applyApiFieldErrors } from '@/utils/formErrors';
import { blankToNull } from '@/utils/masks';

const schema = z.object({
  productId: z.string().min(1, 'Selecione o produto'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Informe a quantidade' })
    .gt(0, 'Quantidade deve ser maior que zero'),
  observation: z.string().optional().or(z.literal('')),
  futureReturn: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export function InventoryEntryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showMessage } = useGlobalError();
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);

  const productsQuery = useProductsQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const entryMutation = useRegisterEntryMutation();

  const defaultProductId = searchParams.get('productId') ?? '';

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productId: defaultProductId,
      quantity: 1,
      observation: '',
      futureReturn: false,
    },
  });

  useEffect(() => {
    if (productsQuery.isError) {
      setFormError('Não foi possível carregar os produtos.');
    }
  }, [productsQuery.isError]);

  const productLabel = useMemo(() => {
    if (!pendingValues) {
      return '';
    }
    const product = (productsQuery.data?.data ?? []).find((item) => item.id === pendingValues.productId);
    return product ? `${product.sku} — ${product.name}` : pendingValues.productId;
  }, [pendingValues, productsQuery.data]);

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setPendingValues(values);
  });

  const confirmEntry = async () => {
    if (!pendingValues) {
      return;
    }
    try {
      const created = await entryMutation.mutateAsync({
        productId: pendingValues.productId,
        quantity: pendingValues.quantity,
        observation: blankToNull(pendingValues.observation),
        futureReturn: pendingValues.futureReturn,
      });
      showMessage(
        pendingValues.futureReturn
          ? 'Devolução futura registrada pela API'
          : 'Entrada registrada pela API',
        'success',
      );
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
        title="Entrada de estoque"
        description="A solicitação é enviada à API. O saldo final é o retornado pelo servidor — o front não calcula."
        formError={formError}
        cancelTo="/inventory"
        submitLabel="Continuar"
        submitting={isSubmitting}
        onSubmit={onSubmit}
      >
        <Alert severity="info">
          Use o endpoint de entrada da API. Marque “Devolução futura” apenas quando for o caso
          previsto no backend.
        </Alert>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <FormControl fullWidth error={Boolean(errors.productId)}>
              <InputLabel id="entry-product-label">Produto</InputLabel>
              <Controller
                name="productId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="entry-product-label"
                    label="Produto"
                    inputProps={{ 'aria-label': 'Produto da entrada' }}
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
              inputProps={{ min: 0.001, step: '0.001', 'aria-label': 'Quantidade da entrada' }}
              error={Boolean(errors.quantity)}
              helperText={errors.quantity?.message}
              {...register('quantity')}
            />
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
          <Grid size={{ xs: 12 }}>
            <Controller
              name="futureReturn"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(event) => field.onChange(event.target.checked)}
                    />
                  }
                  label="Registrar como devolução futura"
                />
              )}
            />
          </Grid>
        </Grid>
      </FormPageShell>

      <ConfirmDialog
        open={pendingValues !== null}
        title="Confirmar entrada"
        description={
          pendingValues
            ? `Enviar à API: ${productLabel}, quantidade ${pendingValues.quantity}${
                pendingValues.futureReturn ? ' (devolução futura)' : ''
              }. O saldo resultante será o informado na resposta.`
            : ''
        }
        confirmLabel="Confirmar envio"
        loading={entryMutation.isPending}
        onCancel={() => setPendingValues(null)}
        onConfirm={() => void confirmEntry()}
      />
    </>
  );
}
