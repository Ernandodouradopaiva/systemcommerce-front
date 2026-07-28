import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '@/auth/AuthContext';
import { isStrongPassword, PASSWORD_POLICY_HINT } from '@/auth/passwordPolicy';
import { FormPageShell } from '@/components/FormPageShell';
import { useLoadingOverlay } from '@/components/LoadingOverlay';
import { ApiClientError } from '@/utils/errors';

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual'),
    newPassword: z
      .string()
      .refine(isStrongPassword, { message: PASSWORD_POLICY_HINT }),
    confirmPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export function ChangePasswordPage() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();
  const { showLoading } = useLoadingOverlay();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    showLoading(true);
    try {
      const message = await changePassword(values.currentPassword, values.newPassword);
      navigate('/login', { replace: true, state: { message } });
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível alterar a senha.');
      }
    } finally {
      showLoading(false);
    }
  });

  return (
    <FormPageShell
      title="Alterar senha"
      description="Após a alteração, a API revoga as sessões ativas e um novo login será necessário."
      formError={errorMessage}
      cancelTo="/dashboard"
      submitLabel="Salvar nova senha"
      submitting={isSubmitting}
      onSubmit={onSubmit}
    >
      <Stack spacing={2}>
        <TextField
          label="Senha atual"
          type="password"
          autoComplete="current-password"
          error={Boolean(errors.currentPassword)}
          helperText={errors.currentPassword?.message}
          {...register('currentPassword')}
        />

        <TextField
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          error={Boolean(errors.newPassword)}
          helperText={errors.newPassword?.message}
          {...register('newPassword')}
        />

        <TextField
          label="Confirmar nova senha"
          type="password"
          autoComplete="new-password"
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </Stack>
    </FormPageShell>
  );
}
