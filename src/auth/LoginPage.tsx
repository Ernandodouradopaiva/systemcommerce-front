import { zodResolver } from '@hookform/resolvers/zod';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '@/auth/AuthContext';
import { loginHeroUrl, systemLogo } from '@/assets/brand';
import { brandGradients, fieldSx } from '@/app/designTokens';
import { useLoadingOverlay } from '@/components/LoadingOverlay';
import { ApiClientError } from '@/utils/errors';

const REMEMBER_KEY = 'sc.rememberedUsername';

const loginSchema = z.object({
  username: z.string().min(1, 'Informe o usuário'),
  password: z.string().min(1, 'Informe a senha'),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const features = [
  {
    icon: StorefrontRoundedIcon,
    title: 'Multilojas',
    description: 'Gerencie uma ou várias lojas.',
  },
  {
    icon: BarChartRoundedIcon,
    title: 'Gestão completa',
    description: 'ERP e PDV integrados e inteligentes.',
  },
  {
    icon: GroupsRoundedIcon,
    title: 'Equipe e Vendas',
    description: 'Cadastre vendedores e acompanhe resultados.',
  },
] as const;

const gradientText = {
  background: brandGradients.accent,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
} as const;

export function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showLoading } = useLoadingOverlay();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const infoFromState = (location.state as { message?: string } | null)?.message;

  useEffect(() => {
    return () => clearSessionMessage();
  }, [clearSessionMessage]);

  const remembered =
    typeof window !== 'undefined' ? (localStorage.getItem(REMEMBER_KEY) ?? '') : '';

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: remembered,
      password: '',
      rememberMe: Boolean(remembered),
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);
    showLoading(true);
    try {
      if (values.rememberMe) {
        localStorage.setItem(REMEMBER_KEY, values.username.trim());
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }
      await login(values.username.trim(), values.password);
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível autenticar. Tente novamente.');
      }
    } finally {
      showLoading(false);
    }
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.05fr) minmax(0, 1fr)' },
        fontFamily: '"IBM Plex Sans", "Segoe UI", sans-serif',
      }}
    >
      {/* Painel esquerdo — marca */}
      <Box
        sx={{
          position: 'relative',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          color: '#F8FAFC',
          overflow: 'hidden',
          backgroundColor: '#0B0E14',
          backgroundImage: `linear-gradient(160deg, rgba(8,10,18,0.88) 0%, rgba(15,18,32,0.82) 45%, rgba(20,16,40,0.9) 100%), url(${loginHeroUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          px: { md: 6, lg: 8 },
          py: 5,
        }}
      >
        <Box
          component="img"
          src={systemLogo}
          alt="System Commerce"
          sx={{
            width: { md: 420, lg: 480 },
            maxWidth: '95%',
            height: 'auto',
            objectFit: 'contain',
            alignSelf: 'flex-start',
          }}
        />

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 520 }}>
          <Typography
            component="h1"
            sx={{
              fontWeight: 700,
              fontSize: { md: '2.5rem', lg: '3rem' },
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              mb: 2,
            }}
          >
            Um sistema. Todas as suas{' '}
            <Box component="span" sx={gradientText}>
              lojas.
            </Box>
          </Typography>
          <Typography sx={{ color: 'rgba(226,232,240,0.82)', fontSize: '1.05rem', lineHeight: 1.6, mb: 5 }}>
            Gerencie suas vendas, estoque, clientes e equipe de múltiplas lojas em um só lugar.
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 2.5,
            }}
          >
            {features.map(({ icon: Icon, title, description }) => (
              <Stack key={title} spacing={1.25} alignItems="flex-start">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: brandGradients.icon,
                    boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
                  }}
                >
                  <Icon sx={{ fontSize: 22, color: '#fff' }} />
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{title}</Typography>
                <Typography sx={{ color: 'rgba(203,213,225,0.85)', fontSize: '0.8rem', lineHeight: 1.45 }}>
                  {description}
                </Typography>
              </Stack>
            ))}
          </Box>
        </Box>

        <Typography sx={{ color: 'rgba(148,163,184,0.9)', fontSize: '0.8rem' }}>
          © {new Date().getFullYear()} System Commerce. Todos os direitos reservados.
        </Typography>
      </Box>

      {/* Painel direito — formulário */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 3, sm: 5, md: 6, lg: 10 },
          py: { xs: 4, md: 5 },
          borderTopLeftRadius: { md: 28 },
          borderBottomLeftRadius: { md: 28 },
          boxShadow: { md: '-24px 0 60px rgba(15,23,42,0.18)' },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: { xs: 2, md: 1 } }}>
          <Button
            size="small"
            startIcon={<LanguageRoundedIcon />}
            endIcon={
              <Box component="span" sx={{ fontSize: 12, opacity: 0.7 }}>
                ▾
              </Box>
            }
            sx={{
              color: '#64748B',
              textTransform: 'none',
              fontWeight: 500,
              borderRadius: 999,
              px: 1.5,
              '&:hover': { bgcolor: '#F1F5F9' },
            }}
          >
            Português
          </Button>
        </Stack>

        {/* Logo mobile */}
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            justifyContent: 'center',
            mb: 3,
          }}
        >
          <Box
            component="img"
            src={systemLogo}
            alt="System Commerce"
            sx={{ width: 340, maxWidth: '92%', height: 'auto', objectFit: 'contain' }}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            maxWidth: 440,
            width: '100%',
            mx: 'auto',
          }}
        >
          <Stack spacing={0.75} mb={3.5} textAlign="center">
            <Typography
              component="h2"
              sx={{ fontWeight: 700, fontSize: { xs: '1.65rem', sm: '1.85rem' }, color: '#0F172A' }}
            >
              Bem-vindo de volta! 👋
            </Typography>
            <Typography sx={{ color: '#64748B', fontSize: '0.95rem' }}>
              Faça login para acessar o sistema
            </Typography>
          </Stack>

          <Box component="form" onSubmit={onSubmit} noValidate>
            <Stack spacing={2.25}>
              {sessionMessage ? <Alert severity="info">{sessionMessage}</Alert> : null}
              {infoFromState ? <Alert severity="success">{infoFromState}</Alert> : null}
              {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

              <TextField
                label="Usuário"
                placeholder="Digite seu usuário"
                autoComplete="username"
                error={Boolean(errors.username)}
                helperText={errors.username?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineRoundedIcon sx={{ color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                }}
                sx={fieldSx}
                {...register('username')}
              />

              <TextField
                label="Senha"
                placeholder="Digite sua senha"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={fieldSx}
                {...register('password')}
              />

              <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                <Controller
                  name="rememberMe"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                          sx={{
                            color: '#CBD5E1',
                            '&.Mui-checked': { color: '#6366F1' },
                          }}
                        />
                      }
                      label={<Typography sx={{ color: '#64748B', fontSize: '0.9rem' }}>Lembrar-me</Typography>}
                    />
                  )}
                />
                <Link
                  component={RouterLink}
                  to="/forgot-password"
                  underline="hover"
                  sx={{ color: '#4F46E5', fontWeight: 600, fontSize: '0.9rem' }}
                >
                  Esqueceu sua senha?
                </Link>
              </Stack>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{
                  mt: 0.5,
                  py: 1.4,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  fontSize: '1rem',
                  textTransform: 'none',
                  color: '#fff',
                  background: brandGradients.primary,
                  boxShadow: '0 12px 28px rgba(79,70,229,0.35)',
                  '&:hover': {
                    background: brandGradients.primaryHover,
                    boxShadow: '0 14px 32px rgba(79,70,229,0.42)',
                  },
                }}
              >
                Entrar
              </Button>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
