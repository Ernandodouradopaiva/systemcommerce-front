import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AuthFormCard } from '@/auth/AuthFormCard';
import { authApi } from '@/auth/authApi';
import { isStrongPassword, PASSWORD_POLICY_HINT } from '@/auth/passwordPolicy';
import { useLoadingOverlay } from '@/components/LoadingOverlay';
import { ApiClientError } from '@/utils/errors';

const schema = z
  .object({
    token: z.string().min(1, 'Informe o token de recuperação'),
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

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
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
      token: searchParams.get('token') ?? '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    showLoading(true);
    try {
      const response = await authApi.resetPassword(values.token.trim(), values.newPassword);
      navigate('/login', {
        replace: true,
        state: { message: response.data.data.message },
      });
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível redefinir a senha.');
      }
    } finally {
      showLoading(false);
    }
  });

  return (
    <AuthFormCard>
      <Stack spacing={1} mb={3} textAlign="center">
        <Typography variant="h4">Nova senha</Typography>
        <Typography color="text.secondary">
          Informe o token recebido e a nova senha. A validação é feita pela API.
        </Typography>
      </Stack>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={2.25}>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <TextField
            label="Token"
            error={Boolean(errors.token)}
            helperText={errors.token?.message}
            {...register('token')}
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
            label="Confirmar senha"
            type="password"
            autoComplete="new-password"
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            Redefinir senha
          </Button>

          <Link component={RouterLink} to="/login" underline="hover" textAlign="center" sx={{ fontWeight: 600 }}>
            Voltar ao login
          </Link>
        </Stack>
      </Box>
    </AuthFormCard>
  );
}
