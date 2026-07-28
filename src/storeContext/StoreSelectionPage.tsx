import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { brandGradients } from '@/app/designTokens';
import { PageHeader } from '@/components/PageHeader';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { useGlobalError } from '@/components/GlobalErrorProvider';

/** Tela inicial quando não há loja padrão / loja ativa. */
export function StoreSelectionPage() {
  const { stores, loading, switchStore, error, refreshStores } = useCurrentStore();
  const { showError } = useGlobalError();
  const navigate = useNavigate();

  const pick = async (storeId: string) => {
    try {
      await switchStore(storeId, { force: true });
      navigate('/dashboard', { replace: true });
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Falha ao selecionar loja');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto' }}>
      <PageHeader
        title="Selecione a loja"
        description="Escolha a loja de trabalho. Apenas lojas autorizadas pela API são listadas."
      />

      {error ? (
        <Stack spacing={2} sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
          <Button onClick={() => void refreshStores()}>Tentar novamente</Button>
        </Stack>
      ) : null}

      <Stack spacing={1.5}>
        {stores.map((s) => (
          <Card key={s.storeId}>
            <CardActionArea onClick={() => void pick(s.storeId)}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: brandGradients.icon,
                    color: '#fff',
                    flexShrink: 0,
                  }}
                >
                  <StorefrontRoundedIcon />
                </Box>
                <Box>
                  <Typography variant="h6" fontSize="1.05rem">
                    {s.storeCode} — {s.storeName}
                  </Typography>
                  {s.defaultStore ? (
                    <Typography variant="caption" color="text.secondary">
                      Loja padrão
                    </Typography>
                  ) : null}
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
        {stores.length === 0 && !error ? (
          <Typography color="text.secondary">Nenhuma loja acessível para este usuário.</Typography>
        ) : null}
      </Stack>
    </Box>
  );
}
