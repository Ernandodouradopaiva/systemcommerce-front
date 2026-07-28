import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import {
  Alert,
  Button,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DetailField } from '@/components/DetailField';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { CustomerAddressesTab } from '@/customers/CustomerAddressesTab';
import { CustomerBlockDialog } from '@/customers/CustomerBlockDialog';
import { CustomerCommercialConditionTab } from '@/customers/CustomerCommercialConditionTab';
import { CustomerConsentsTab } from '@/customers/CustomerConsentsTab';
import { CustomerContactsTab } from '@/customers/CustomerContactsTab';
import { classificationLabel, registrationOriginLabel, statusLabel } from '@/customers/customerMappers';
import { CustomerStatusHistoryTab } from '@/customers/CustomerStatusHistoryTab';
import { CustomerStoreRelationshipsTab } from '@/customers/CustomerStoreRelationshipsTab';
import { PartyFiscalTab } from '@/fiscal/PartyFiscalTab';
import {
  useActivateCustomerMutation,
  useBlockCustomerMutation,
  useCustomerQuery,
  useInactivateCustomerMutation,
  useUnblockCustomerMutation,
} from '@/customers/useCustomers';
import { formatCep, formatDocument, formatPhone } from '@/utils/masks';
import { formatMoney } from '@/utils/format';
import { PERMISSIONS } from '@/types/permissions';

function statusChipColor(status: string): 'success' | 'error' | 'default' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'BLOCKED') return 'error';
  return 'default';
}

export function CustomerDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const query = useCustomerQuery(id);
  const activateMutation = useActivateCustomerMutation();
  const inactivateMutation = useInactivateCustomerMutation();
  const blockMutation = useBlockCustomerMutation();
  const unblockMutation = useUnblockCustomerMutation();
  const [confirmAction, setConfirmAction] = useState<'activate' | 'inactivate' | 'unblock' | null>(null);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [tab, setTab] = useState(0);

  if (query.isLoading) {
    return <PageLoader label="Carregando cliente..." />;
  }

  if (query.isError || !query.data) {
    return <Alert severity="error">Cliente não encontrado ou indisponível.</Alert>;
  }

  const customer = query.data;
  const isActive = customer.status === 'ACTIVE';
  const isBlocked = customer.status === 'BLOCKED';

  const runStatusChange = async () => {
    if (!confirmAction || !id) {
      return;
    }
    try {
      if (confirmAction === 'activate') {
        await activateMutation.mutateAsync(id);
        showMessage('Cliente ativado com sucesso', 'success');
      } else if (confirmAction === 'inactivate') {
        await inactivateMutation.mutateAsync(id);
        showMessage('Cliente inativado com sucesso', 'success');
      } else {
        await unblockMutation.mutateAsync(id);
        showMessage('Cliente desbloqueado com sucesso', 'success');
      }
    } catch (error) {
      showError(error);
    } finally {
      setConfirmAction(null);
    }
  };

  const runBlock = async (reason: string) => {
    if (!id) return;
    try {
      await blockMutation.mutateAsync({ id, reason });
      showMessage('Cliente bloqueado com sucesso', 'success');
      setBlockDialogOpen(false);
    } catch (error) {
      showError(error);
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
          mb={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">{customer.name}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={customer.type === 'PF' ? 'Pessoa física' : 'Pessoa jurídica'} />
              <Chip label={statusLabel(customer.status)} color={statusChipColor(customer.status)} />
              {customer.classification ? (
                <Chip label={classificationLabel(customer.classification)} variant="outlined" />
              ) : null}
              {!customer.usableForSale ? (
                <Chip label="Sem venda/pedido novo" color="warning" variant="outlined" />
              ) : null}
              {isBlocked && !customer.usableForQuote ? (
                <Chip label="Sem orçamento" color="warning" variant="outlined" />
              ) : null}
            </Stack>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/customers" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
              <Button
                component={RouterLink}
                to={`/customers/${customer.id}/edit`}
                variant="contained"
                startIcon={<EditIcon />}
              >
                Editar
              </Button>
            </CanAccess>
            {isActive ? (
              <CanAccess anyOf={[PERMISSIONS.CUSTOMER_UPDATE, PERMISSIONS.CUSTOMER_DELETE]}>
                <Button color="warning" variant="outlined" onClick={() => setConfirmAction('inactivate')}>
                  Inativar
                </Button>
              </CanAccess>
            ) : isBlocked ? null : (
              <CanAccess permission={PERMISSIONS.CUSTOMER_UPDATE}>
                <Button color="success" variant="outlined" onClick={() => setConfirmAction('activate')}>
                  Ativar
                </Button>
              </CanAccess>
            )}
            {isBlocked ? (
              <CanAccess permission={PERMISSIONS.CUSTOMER_STATUS_MANAGE}>
                <Button
                  color="success"
                  variant="contained"
                  startIcon={<LockOpenIcon />}
                  onClick={() => setConfirmAction('unblock')}
                >
                  Desbloquear
                </Button>
              </CanAccess>
            ) : (
              <CanAccess permission={PERMISSIONS.CUSTOMER_STATUS_MANAGE}>
                <Button
                  color="error"
                  variant="contained"
                  startIcon={<LockIcon />}
                  onClick={() => setBlockDialogOpen(true)}
                >
                  Bloquear
                </Button>
              </CanAccess>
            )}
          </Stack>
        </Stack>

        {isBlocked && customer.blockedReason ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            Bloqueado em {customer.blockedAt ? new Date(customer.blockedAt).toLocaleString('pt-BR') : '—'}.
            Motivo: {customer.blockedReason}
          </Alert>
        ) : null}

        <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }} variant="scrollable">
          <Tab label="Dados" />
          <Tab label="Endereços" />
          <Tab label="Contatos" />
          <Tab label="Condições" />
          <Tab label="Lojas" />
          <Tab label="Consentimentos" />
          <Tab label="Histórico" />
          <Tab label="Fiscal" />
        </Tabs>

        {tab === 0 ? (
          <>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField
                  label={customer.type === 'PF' ? 'CPF' : 'CNPJ'}
                  value={formatDocument(customer.type, customer.document)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Nome fantasia" value={customer.tradeName} />
              </Grid>
              {customer.type === 'PJ' ? (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <DetailField label="Inscrição estadual" value={customer.stateRegistration} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <DetailField label="Inscrição municipal" value={customer.municipalRegistration} />
                  </Grid>
                </>
              ) : (
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <DetailField label="Data de nascimento" value={customer.birthDate} />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="E-mail" value={customer.email} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Telefone" value={customer.phone ? formatPhone(customer.phone) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Celular" value={customer.mobile ? formatPhone(customer.mobile) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="CEP" value={customer.zipCode ? formatCep(customer.zipCode) : null} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 8 }}>
                <DetailField
                  label="Endereço"
                  value={[customer.street, customer.number, customer.complement].filter(Boolean).join(', ')}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Bairro" value={customer.district} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField
                  label="Cidade/UF"
                  value={
                    customer.city || customer.state
                      ? `${customer.city ?? ''}${customer.state ? `/${customer.state}` : ''}`
                      : null
                  }
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <DetailField label="Observações" value={customer.notes} />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle1" fontWeight={600} mt={1}>
                  Comercial
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Origem do cadastro" value={registrationOriginLabel(customer.registrationOrigin)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Classificação" value={classificationLabel(customer.classification)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Limite de crédito" value={formatMoney(customer.creditLimit)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Indicador de inadimplência" value={customer.delinquencyIndicator} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <DetailField label="Permite orçamento quando bloqueado" value={customer.allowQuoteWhenBlocked} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <DetailField label="Observações comerciais" value={customer.commercialNotes} />
              </Grid>
            </Grid>
          </>
        ) : null}

        {tab === 1 && id ? <CustomerAddressesTab customerId={id} /> : null}
        {tab === 2 && id ? <CustomerContactsTab customerId={id} /> : null}
        {tab === 3 && id ? <CustomerCommercialConditionTab customerId={id} /> : null}
        {tab === 4 && id ? <CustomerStoreRelationshipsTab customerId={id} /> : null}
        {tab === 5 && id ? <CustomerConsentsTab customerId={id} /> : null}
        {tab === 6 && id ? <CustomerStatusHistoryTab customerId={id} /> : null}
        {tab === 7 && id ? <PartyFiscalTab partyType="CUSTOMER" partyId={id} /> : null}
      </Paper>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === 'activate'
            ? 'Ativar cliente'
            : confirmAction === 'inactivate'
              ? 'Inativar cliente'
              : 'Desbloquear cliente'
        }
        description={
          confirmAction === 'activate'
            ? 'Confirma a ativação deste cliente? A decisão é processada pela API.'
            : confirmAction === 'inactivate'
              ? 'Confirma a inativação deste cliente? A API decide os efeitos (ex.: uso em vendas).'
              : 'Confirma o desbloqueio deste cliente? Ele voltará ao status ativo.'
        }
        confirmLabel={
          confirmAction === 'activate' ? 'Ativar' : confirmAction === 'inactivate' ? 'Inativar' : 'Desbloquear'
        }
        loading={activateMutation.isPending || inactivateMutation.isPending || unblockMutation.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => void runStatusChange()}
      />

      <CustomerBlockDialog
        open={blockDialogOpen}
        loading={blockMutation.isPending}
        onCancel={() => setBlockDialogOpen(false)}
        onConfirm={(reason) => void runBlock(reason)}
      />
    </Stack>
  );
}
