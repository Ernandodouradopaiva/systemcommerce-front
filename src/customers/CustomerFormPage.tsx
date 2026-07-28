import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { CustomerFormFields } from '@/customers/CustomerFormFields';
import {
  customerFormSchema,
  emptyCustomerForm,
  type CustomerFormValues,
} from '@/customers/customerFormSchema';
import { customerToFormValues, toCustomerPayload } from '@/customers/customerMappers';
import {
  useCreateCustomerMutation,
  useCustomerQuery,
  useUpdateCustomerMutation,
} from '@/customers/useCustomers';
import { applyApiFieldErrors } from '@/utils/formErrors';

type Mode = 'create' | 'edit';

export function CustomerFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage } = useGlobalError();
  const [formError, setFormError] = useState<string | null>(null);

  const customerQuery = useCustomerQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreateCustomerMutation();
  const updateMutation = useUpdateCustomerMutation(id ?? '');

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: emptyCustomerForm,
  });

  useEffect(() => {
    if (mode === 'edit' && customerQuery.data) {
      reset(customerToFormValues(customerQuery.data));
    }
  }, [mode, customerQuery.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const payload = toCustomerPayload(values);
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        showMessage('Cliente criado com sucesso', 'success');
        navigate(`/customers/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(payload);
      showMessage('Cliente atualizado com sucesso', 'success');
      navigate(`/customers/${updated.id}`);
    } catch (error) {
      const message = applyApiFieldErrors(error, setError);
      setFormError(message);
    }
  });

  if (mode === 'edit' && customerQuery.isLoading) {
    return <PageLoader label="Carregando cliente..." />;
  }

  if (mode === 'edit' && customerQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o cliente.</Alert>;
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">{mode === 'create' ? 'Novo cliente' : 'Editar cliente'}</Typography>
        <Typography color="text.secondary">
          O formulário se adapta a pessoa física ou jurídica. A API valida documento, unicidade e
          demais regras.
        </Typography>
      </Stack>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={3}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <CustomerFormFields
            register={register}
            control={control}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />

          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button component={RouterLink} to={mode === 'edit' && id ? `/customers/${id}` : '/customers'}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {mode === 'create' ? 'Salvar' : 'Atualizar'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}

export function CustomerCreatePage() {
  return <CustomerFormPage mode="create" />;
}

export function CustomerEditPage() {
  return <CustomerFormPage mode="edit" />;
}
