import EditIcon from '@mui/icons-material/Edit';
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  useActivateSupplierMutation,
  useBlockSupplierMutation,
  useDeleteSupplierMutation,
  useInactivateSupplierMutation,
  useSupplierQuery,
  useUnblockSupplierMutation,
} from '@/suppliers/useSuppliers';
import { SupplierAddressesTab } from '@/suppliers/tabs/SupplierAddressesTab';
import { PartyFiscalTab } from '@/fiscal/PartyFiscalTab';
import { SupplierBankAccountsTab } from '@/suppliers/tabs/SupplierBankAccountsTab';
import { SupplierConditionsTab } from '@/suppliers/tabs/SupplierConditionsTab';
import { SupplierContactsTab } from '@/suppliers/tabs/SupplierContactsTab';
import { SupplierHistoryTab } from '@/suppliers/tabs/SupplierHistoryTab';
import { SupplierProductsTab } from '@/suppliers/tabs/SupplierProductsTab';
import { formatCep, formatDocument, formatPhone } from '@/utils/masks';
import { PERMISSIONS } from '@/types/permissions';

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography>{value && value.trim() ? value : '—'}</Typography>
    </Stack>
  );
}

const TAX_CONTRIBUTOR_LABELS: Record<string, string> = {
  CONTRIBUTOR: 'Contribuinte ICMS',
  EXEMPT: 'Isento',
  NON_CONTRIBUTOR: 'Não contribuinte',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
  BLOCKED: 'Bloqueado',
};

function statusColor(status: string): 'success' | 'default' | 'error' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'BLOCKED') return 'error';
  return 'default';
}

type ConfirmAction = 'activate' | 'inactivate' | 'unblock' | 'delete';

export function SupplierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierQuery(id);
  const activateMutation = useActivateSupplierMutation();
  const inactivateMutation = useInactivateSupplierMutation();
  const blockMutation = useBlockSupplierMutation();
  const unblockMutation = useUnblockSupplierMutation();
  const deleteMutation = useDeleteSupplierMutation();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [tab, setTab] = useState(0);

  if (query.isLoading) {
    return <PageLoader label="Carregando fornecedor..." />;
  }

  if (query.isError || !query.data) {
    return <Alert severity="error">Fornecedor não encontrado ou indisponível.</Alert>;
  }

  const supplier = query.data;
  const isActive = supplier.status === 'ACTIVE';
  const isBlocked = supplier.status === 'BLOCKED';

  const runAction = async () => {
    if (!confirmAction || !id) return;
    try {
      if (confirmAction === 'activate') {
        await activateMutation.mutateAsync(id);
        showMessage('Fornecedor ativado com sucesso', 'success');
      } else if (confirmAction === 'inactivate') {
        await inactivateMutation.mutateAsync(id);
        showMessage('Fornecedor inativado com sucesso', 'success');
      } else if (confirmAction === 'unblock') {
        await unblockMutation.mutateAsync(id);
        showMessage('Fornecedor desbloqueado com sucesso', 'success');
      } else {
        await deleteMutation.mutateAsync(id);
        showMessage('Fornecedor excluído', 'success');
        navigate('/suppliers');
      }
    } catch (error) {
      showError(error);
    } finally {
      setConfirmAction(null);
    }
  };

  const submitBlock = async () => {
    if (!id || !blockReason.trim()) {
      showError(new Error('Informe o motivo do bloqueio'));
      return;
    }
    try {
      await blockMutation.mutateAsync({ id, reason: blockReason.trim() });
      showMessage('Fornecedor bloqueado com sucesso', 'success');
      setBlockDialogOpen(false);
      setBlockReason('');
    } catch (error) {
      showError(error);
    }
  };

  const confirmCopy: Record<ConfirmAction, { title: string; description: string; label: string }> = {
    activate: {
      title: 'Ativar fornecedor',
      description: 'Confirma a ativação deste fornecedor?',
      label: 'Ativar',
    },
    inactivate: {
      title: 'Inativar fornecedor',
      description: 'Fornecedores inativos não podem receber novos pedidos de compra. Confirma a inativação?',
      label: 'Inativar',
    },
    unblock: {
      title: 'Desbloquear fornecedor',
      description: 'Confirma o desbloqueio deste fornecedor? Ele voltará a poder receber novos pedidos de compra.',
      label: 'Desbloquear',
    },
    delete: {
      title: 'Excluir fornecedor',
      description: 'Confirma a exclusão? A API pode inativar logicamente se houver vínculos.',
      label: 'Excluir',
    },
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
            <Typography variant="h4">{supplier.legalName}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={supplier.code} variant="outlined" />
              <Chip label={supplier.type === 'PF' ? 'Pessoa física' : 'Pessoa jurídica'} />
              <Chip
                label={STATUS_LABELS[supplier.status] ?? supplier.status}
                color={statusColor(supplier.status)}
              />
              {supplier.category ? <Chip label={supplier.category} variant="outlined" /> : null}
            </Stack>
            {isBlocked && supplier.blockedReason ? (
              <Alert severity="error" sx={{ mt: 1 }}>
                Bloqueado em {supplier.blockedAt ? new Date(supplier.blockedAt).toLocaleString('pt-BR') : '—'}:{' '}
                {supplier.blockedReason}
              </Alert>
            ) : null}
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/suppliers" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
              <Button
                component={RouterLink}
                to={`/suppliers/${supplier.id}/edit`}
                variant="contained"
                startIcon={<EditIcon />}
              >
                Editar
              </Button>
            </CanAccess>
            {isActive ? (
              <CanAccess anyOf={[PERMISSIONS.SUPPLIER_UPDATE, PERMISSIONS.SUPPLIER_DELETE]}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmAction('inactivate')}>
                  Inativar
                </Button>
              </CanAccess>
            ) : !isBlocked ? (
              <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
                <Button color="success" variant="outlined" onClick={() => setConfirmAction('activate')}>
                  Ativar
                </Button>
              </CanAccess>
            ) : null}
            <CanAccess permission={PERMISSIONS.SUPPLIER_STATUS_MANAGE}>
              {isBlocked ? (
                <Button color="success" variant="outlined" onClick={() => setConfirmAction('unblock')}>
                  Desbloquear
                </Button>
              ) : (
                <Button color="error" variant="outlined" onClick={() => setBlockDialogOpen(true)}>
                  Bloquear
                </Button>
              )}
            </CanAccess>
            <CanAccess permission={PERMISSIONS.SUPPLIER_DELETE}>
              <Button color="error" variant="outlined" onClick={() => setConfirmAction('delete')}>
                Excluir
              </Button>
            </CanAccess>
          </Stack>
        </Stack>

        <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }} variant="scrollable">
          <Tab label="Dados" />
          <Tab label="Endereços" />
          <Tab label="Contatos" />
          <Tab label="Banco" />
          <Tab label="Condições" />
          <Tab label="Produtos" />
          <Tab label="Histórico" />
          <Tab label="Fiscal" />
        </Tabs>

        {tab === 0 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  label={supplier.type === 'PF' ? 'CPF' : 'CNPJ'}
                  value={formatDocument(supplier.type, supplier.document)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Nome fantasia" value={supplier.tradeName} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Inscrição estadual" value={supplier.stateRegistration} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Inscrição municipal" value={supplier.municipalRegistration} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  label="Indicador de contribuinte"
                  value={
                    supplier.taxContributorIndicator
                      ? TAX_CONTRIBUTOR_LABELS[supplier.taxContributorIndicator] ??
                        supplier.taxContributorIndicator
                      : null
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Categoria" value={supplier.category} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Contato" value={supplier.contactName} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="E-mail" value={supplier.email} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Site" value={supplier.website} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Telefone" value={supplier.phone ? formatPhone(supplier.phone) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Celular" value={supplier.mobile ? formatPhone(supplier.mobile) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="CEP" value={supplier.zipCode ? formatCep(supplier.zipCode) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 8 }}>
                <Field
                  label="Endereço (comercial padrão)"
                  value={[supplier.street, supplier.number, supplier.complement].filter(Boolean).join(', ')}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field label="Bairro" value={supplier.district} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Field
                  label="Cidade/UF"
                  value={
                    supplier.city || supplier.state
                      ? `${supplier.city ?? ''}${supplier.state ? `/${supplier.state}` : ''}`
                      : null
                  }
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Field label="Observações" value={supplier.notes} />
              </Grid>
            </Grid>
          </>
        ) : null}

        {tab === 1 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierAddressesTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 2 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierContactsTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 3 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierBankAccountsTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 4 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierConditionsTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 5 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierProductsTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 6 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <SupplierHistoryTab supplierId={supplier.id} />
          </>
        ) : null}

        {tab === 7 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <PartyFiscalTab partyType="SUPPLIER" partyId={supplier.id} />
          </>
        ) : null}
      </Paper>

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction ? confirmCopy[confirmAction].title : ''}
        description={confirmAction ? confirmCopy[confirmAction].description : ''}
        confirmLabel={confirmAction ? confirmCopy[confirmAction].label : 'Confirmar'}
        loading={
          activateMutation.isPending ||
          inactivateMutation.isPending ||
          unblockMutation.isPending ||
          deleteMutation.isPending
        }
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => void runAction()}
      />

      <Dialog open={blockDialogOpen} onClose={() => setBlockDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Bloquear fornecedor</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Um fornecedor bloqueado não pode receber novos pedidos de compra até ser desbloqueado.
          </Typography>
          <TextField
            label="Motivo do bloqueio"
            required
            fullWidth
            multiline
            minRows={2}
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBlockDialogOpen(false)}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void submitBlock()}
            disabled={blockMutation.isPending}
          >
            Bloquear
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
