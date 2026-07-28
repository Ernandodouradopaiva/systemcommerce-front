import { Button, Grid, Paper, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { CustomerCommercialConditionPayload } from '@/customers/types';
import {
  useCustomerCommercialConditionQuery,
  useUpsertCustomerCommercialConditionMutation,
} from '@/customers/useCustomerSubResources';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: CustomerCommercialConditionPayload = {
  paymentTermDays: null,
  paymentCondition: '',
  priceTableId: '',
  notes: '',
};

export function CustomerCommercialConditionTab({ customerId }: { customerId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerCommercialConditionQuery(customerId);
  const upsertMutation = useUpsertCustomerCommercialConditionMutation(customerId);
  const [form, setForm] = useState<CustomerCommercialConditionPayload>(emptyForm);

  useEffect(() => {
    if (query.data) {
      setForm({
        paymentTermDays: query.data.paymentTermDays,
        paymentCondition: query.data.paymentCondition ?? '',
        priceTableId: query.data.priceTableId ?? '',
        notes: query.data.notes ?? '',
      });
    }
  }, [query.data]);

  const submit = async () => {
    try {
      await upsertMutation.mutateAsync({
        ...form,
        priceTableId: form.priceTableId?.trim() || null,
        paymentCondition: form.paymentCondition?.trim() || null,
        notes: form.notes?.trim() || null,
      });
      showMessage('Condição comercial salva com sucesso', 'success');
    } catch (error) {
      showError(error);
    }
  };

  if (query.isLoading) {
    return <PageLoader label="Carregando condição comercial..." />;
  }

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography color="text.secondary" mb={2}>
        Condição comercial vigente para o cliente na organização (nível corporativo, não por loja).
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            label="Prazo de pagamento (dias)"
            type="number"
            value={form.paymentTermDays ?? ''}
            onChange={(event) =>
              setForm({
                ...form,
                paymentTermDays: event.target.value === '' ? null : Number(event.target.value),
              })
            }
            fullWidth
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 8 }}>
          <TextField
            label="Condição de pagamento"
            value={form.paymentCondition ?? ''}
            onChange={(event) => setForm({ ...form, paymentCondition: event.target.value })}
            placeholder="Ex.: 30/60/90 dias, boleto"
            fullWidth
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="ID da tabela de preço (opcional)"
            value={form.priceTableId ?? ''}
            onChange={(event) => setForm({ ...form, priceTableId: event.target.value })}
            helperText="Informe o UUID da tabela de preço aplicável, se houver."
            fullWidth
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Observações comerciais"
            value={form.notes ?? ''}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            multiline
            minRows={3}
            fullWidth
          />
        </Grid>
      </Grid>
      <Stack direction="row" justifyContent="flex-end" mt={2}>
        <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
          <Button variant="contained" onClick={() => void submit()} disabled={upsertMutation.isPending}>
            Salvar condição comercial
          </Button>
        </CanAccess>
      </Stack>
    </Paper>
  );
}
