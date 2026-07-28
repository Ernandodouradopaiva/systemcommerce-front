import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthFormCard } from '@/auth/AuthFormCard';
import { authApi } from '@/auth/authApi';
import { useLoadingOverlay } from '@/components/LoadingOverlay';
import { ApiClientError } from '@/utils/errors';

const schema = z.object({
  email: z.string().min(1, 'Informe o e-mail').email('E-mail inválido'),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { showLoading } = useLoadingOverlay();
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    setApiMessage(null);
    setDevToken(null);
    showLoading(true);
    try {
      const response = await authApi.forgotPassword(values.email.trim());
      const payload = response.data.data;
      setApiMessage(payload.message);
      if (import.meta.env.DEV && payload.resetToken) {
        setDevToken(payload.resetToken);
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível solicitar a recuperação.');
      }
    } finally {
      showLoading(false);
    }
  });

  return (
    <AuthFormCard>
      <Stack spacing={1} mb={3} textAlign="center">
        <Typography variant="h4">Recuperar senha</Typography>
        <Typography color="text.secondary">
          Informe o e-mail cadastrado. A API processa a solicitação e retorna a mensagem oficial.
        </Typography>
      </Stack>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={2.25}>
          {apiMessage ? <Alert severity="success">{apiMessage}</Alert> : null}
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
          {devToken ? (
            <Alert severity="info">
              Ambiente de desenvolvimento: token disponível.{' '}
              <Button
                size="small"
                onClick={() =>
                  navigate(`/reset-password?token=${encodeURIComponent(devToken)}`)
                }
              >
                Continuar redefinição
              </Button>
            </Alert>
          ) : null}

          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            Enviar
          </Button>

          <Link component={RouterLink} to="/login" underline="hover" textAlign="center" sx={{ fontWeight: 600 }}>
            Voltar ao login
          </Link>
        </Stack>
      </Box>
    </AuthFormCard>
  );
}
