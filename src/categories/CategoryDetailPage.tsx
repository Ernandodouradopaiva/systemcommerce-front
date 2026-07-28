import EditIcon from '@mui/icons-material/Edit';
import { Alert, Button, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import {
  useActivateCategoryMutation,
  useCategoryQuery,
  useInactivateCategoryMutation,
} from '@/categories/useCategories';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DetailField } from '@/components/DetailField';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageLoader } from '@/components/PageLoader';
import { StatusChip } from '@/components/StatusChip';
import { PERMISSIONS } from '@/types/permissions';

export function CategoryDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const query = useCategoryQuery(id);
  const activateMutation = useActivateCategoryMutation();
  const inactivateMutation = useInactivateCategoryMutation();
  const [confirmAction, setConfirmAction] = useState<'activate' | 'inactivate' | null>(null);

  if (query.isLoading) {
    return <PageLoader label="Carregando categoria..." />;
  }

  if (query.isError || !query.data) {
    return <Alert severity="error">Categoria não encontrada ou indisponível.</Alert>;
  }

  const category = query.data;
  const isActive = category.status === 'ACTIVE';

  const runStatusChange = async () => {
    if (!confirmAction || !id) {
      return;
    }
    try {
      if (confirmAction === 'activate') {
        await activateMutation.mutateAsync(id);
        showMessage('Categoria ativada com sucesso', 'success');
      } else {
        await inactivateMutation.mutateAsync(id);
        showMessage('Categoria inativada com sucesso', 'success');
      }
    } catch (error) {
      showError(error);
    } finally {
      setConfirmAction(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ md: 'flex-start' }}
          gap={2}
          mb={3}
        >
          <Stack spacing={1}>
            <Typography variant="h4">{category.name}</Typography>
            <StatusChip status={category.status} />
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/categories" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.CATEGORY_MANAGE}>
              <Button
                component={RouterLink}
                to={`/categories/${category.id}/edit`}
                variant="contained"
                startIcon={<EditIcon />}
              >
                Editar
              </Button>
            </CanAccess>
            {isActive ? (
              <CanAccess permission={PERMISSIONS.CATEGORY_MANAGE}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmAction('inactivate')}>
                  Inativar
                </Button>
              </CanAccess>
            ) : (
              <CanAccess permission={PERMISSIONS.CATEGORY_MANAGE}>
                <Button color="success" variant="outlined" onClick={() => setConfirmAction('activate')}>
                  Ativar
                </Button>
              </CanAccess>
            )}
          </Stack>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailField label="Categoria pai" value={category.parentName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailField label="Situação" value={category.status === 'ACTIVE' ? 'Ativo' : 'Inativo'} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailField label="Descrição" value={category.description} />
          </Grid>
        </Grid>
      </Paper>

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'activate' ? 'Ativar categoria' : 'Inativar categoria'}
        description={
          confirmAction === 'activate'
            ? 'Confirma a ativação desta categoria? A decisão é processada pela API.'
            : 'Confirma a inativação desta categoria? A API decide os efeitos (ex.: novos produtos).'
        }
        confirmLabel={confirmAction === 'activate' ? 'Ativar' : 'Inativar'}
        loading={activateMutation.isPending || inactivateMutation.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => void runStatusChange()}
      />
    </Stack>
  );
}
