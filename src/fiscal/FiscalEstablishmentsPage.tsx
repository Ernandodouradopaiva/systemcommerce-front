import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import {
  fiscalApi,
  type FiscalEstablishment,
  type FiscalEnvironment,
} from '@/fiscal/fiscalApi';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm = {
  legalName: '',
  tradeName: '',
  cnpj: '',
  stateRegistration: '',
  municipalRegistration: '',
  cnaePrincipal: '',
  ibgeCityCode: '',
  uf: 'CE',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  phone: '',
  email: '',
  taxRegime: 'SIMPLES_NACIONAL',
  crt: 1,
  taxpayerIndicator: 'CONTRIBUTOR',
  fiscalEnvironment: 'HOMOLOGATION' as FiscalEnvironment,
  defaultNfeSeries: '1',
  defaultNfceSeries: '1',
  allowsNfe: true,
  allowsNfce: true,
};

export function FiscalEstablishmentsPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentStore, currentOrganizationId } = useCurrentStore();
  const [rows, setRows] = useState<FiscalEstablishment[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fiscalApi.listEstablishments({
        organizationId: currentOrganizationId ?? undefined,
        storeId: currentStore?.storeId,
        size: 100,
      } as { organizationId?: string; storeId?: string });
      setRows(res.data.data ?? []);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganizationId, currentStore?.storeId]);

  const columns: DataTableColumn<FiscalEstablishment>[] = [
    { id: 'store', label: 'Loja', render: (r) => r.storeCode ?? r.storeId },
    { id: 'legal', label: 'Razão social', render: (r) => r.legalName },
    { id: 'cnpj', label: 'CNPJ', render: (r) => r.cnpj },
    { id: 'uf', label: 'UF', render: (r) => r.uf },
    { id: 'env', label: 'Ambiente', render: (r) => r.fiscalEnvironment },
    {
      id: 'models',
      label: 'Modelos',
      render: (r) => [r.allowsNfe ? '55' : null, r.allowsNfce ? '65' : null].filter(Boolean).join(' / '),
    },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Stack direction="row" gap={1}>
          <CanAccess permission={PERMISSIONS.FISCAL_ESTABLISHMENT_UPDATE}>
            <Button
              size="small"
              onClick={async () => {
                try {
                  await fiscalApi.validateEstablishment(r.id);
                  showMessage('Configuração validada', 'success');
                } catch (e) {
                  showError(e);
                }
              }}
            >
              Validar
            </Button>
          </CanAccess>
          <CanAccess permission={PERMISSIONS.FISCAL_ENVIRONMENT_CHANGE}>
            <Button
              size="small"
              onClick={async () => {
                try {
                  const next = r.fiscalEnvironment === 'PRODUCTION' ? 'HOMOLOGATION' : 'PRODUCTION';
                  await fiscalApi.setEnvironment(r.id, next);
                  showMessage(`Ambiente: ${next}`, 'success');
                  await load();
                } catch (e) {
                  showError(e);
                }
              }}
            >
              Alternar ambiente
            </Button>
          </CanAccess>
        </Stack>
      ),
    },
  ];

  const submit = async () => {
    if (!currentOrganizationId || !currentStore?.storeId) {
      showMessage('Selecione uma loja de trabalho', 'warning');
      return;
    }
    try {
      await fiscalApi.createEstablishment({
        organizationId: currentOrganizationId,
        storeId: currentStore.storeId,
        ...form,
        cnpj: form.cnpj.replace(/\D/g, ''),
        zipCode: form.zipCode.replace(/\D/g, '') || null,
      });
      showMessage('Estabelecimento fiscal cadastrado', 'success');
      setOpen(false);
      setForm(emptyForm);
      await load();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Estabelecimentos fiscais"
        description="Configuração fiscal por loja (NF-e / NFC-e). Homologação e produção são separados."
        actions={
          <CanAccess permission={PERMISSIONS.FISCAL_ESTABLISHMENT_CREATE}>
            <Button variant="contained" onClick={() => setOpen(true)} disabled={!currentStore}>
              Nova configuração
            </Button>
          </CanAccess>
        }
      />
      {!currentStore ? (
        <Alert severity="info">Selecione a loja de trabalho para gerenciar o estabelecimento fiscal.</Alert>
      ) : null}
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Cadastrar estabelecimento fiscal</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Razão social"
              value={form.legalName}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
              required
              fullWidth
            />
            <TextField
              label="Nome fantasia"
              value={form.tradeName}
              onChange={(e) => setForm({ ...form, tradeName: e.target.value })}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
              <TextField
                label="CNPJ (14 dígitos)"
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="IE"
                value={form.stateRegistration}
                onChange={(e) => setForm({ ...form, stateRegistration: e.target.value })}
                fullWidth
              />
              <TextField
                label="IM"
                value={form.municipalRegistration}
                onChange={(e) => setForm({ ...form, municipalRegistration: e.target.value })}
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
              <TextField
                label="UF"
                value={form.uf}
                onChange={(e) => setForm({ ...form, uf: e.target.value.toUpperCase() })}
                required
                inputProps={{ maxLength: 2 }}
              />
              <TextField
                label="IBGE município"
                value={form.ibgeCityCode}
                onChange={(e) => setForm({ ...form, ibgeCityCode: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="CNAE"
                value={form.cnaePrincipal}
                onChange={(e) => setForm({ ...form, cnaePrincipal: e.target.value })}
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
              <TextField
                select
                label="Regime"
                value={form.taxRegime}
                onChange={(e) => setForm({ ...form, taxRegime: e.target.value })}
                fullWidth
              >
                <MenuItem value="SIMPLES_NACIONAL">Simples Nacional</MenuItem>
                <MenuItem value="SIMPLES_EXCESSO">Simples — excesso sublimite</MenuItem>
                <MenuItem value="REGIME_NORMAL">Regime normal</MenuItem>
              </TextField>
              <TextField
                select
                label="CRT"
                value={form.crt}
                onChange={(e) => setForm({ ...form, crt: Number(e.target.value) })}
                fullWidth
              >
                <MenuItem value={1}>1 — Simples Nacional</MenuItem>
                <MenuItem value={2}>2 — Simples excesso</MenuItem>
                <MenuItem value={3}>3 — Regime Normal</MenuItem>
              </TextField>
              <TextField
                select
                label="Ambiente"
                value={form.fiscalEnvironment}
                onChange={(e) =>
                  setForm({ ...form, fiscalEnvironment: e.target.value as FiscalEnvironment })
                }
                fullWidth
              >
                <MenuItem value="HOMOLOGATION">Homologação</MenuItem>
                <MenuItem value="PRODUCTION">Produção</MenuItem>
              </TextField>
            </Stack>
            <Stack direction="row" gap={2}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.allowsNfe}
                    onChange={(e) => setForm({ ...form, allowsNfe: e.target.checked })}
                  />
                }
                label="NF-e (55)"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.allowsNfce}
                    onChange={(e) => setForm({ ...form, allowsNfce: e.target.checked })}
                  />
                }
                label="NFC-e (65)"
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => void submit()}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
