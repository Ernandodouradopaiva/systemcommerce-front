import { Button, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { fiscalApi, type DigitalCertificate } from '@/fiscal/fiscalApi';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function FiscalCertificatesPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId } = useCurrentStore();
  const [rows, setRows] = useState<DigitalCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fiscalApi.listCertificates({
        organizationId: currentOrganizationId ?? undefined,
      });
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
  }, [currentOrganizationId]);

  const upload = async () => {
    if (!file || !password || !currentOrganizationId) {
      showMessage('Informe arquivo, senha e loja/organização', 'warning');
      return;
    }
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('password', password);
      form.append('organizationId', currentOrganizationId);
      form.append('type', 'A1');
      await fiscalApi.uploadCertificate(form);
      showMessage('Certificado enviado (senha cifrada no servidor)', 'success');
      setFile(null);
      setPassword('');
      await load();
    } catch (e) {
      showError(e);
    }
  };

  const columns: DataTableColumn<DigitalCertificate>[] = [
    { id: 'holder', label: 'Titular', render: (r) => r.holderName ?? '—' },
    { id: 'cnpj', label: 'CNPJ', render: (r) => r.cnpj ?? '—' },
    { id: 'type', label: 'Tipo', render: (r) => r.type },
    {
      id: 'valid',
      label: 'Validade',
      render: (r) =>
        r.validUntil ? new Date(r.validUntil).toLocaleDateString('pt-BR') : '—',
    },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
    {
      id: 'secret',
      label: 'Segredos',
      render: (r) =>
        r.hasKeystore && r.passwordConfigured ? 'Configurados (ocultos)' : 'Incompletos',
    },
    {
      id: 'actions',
      label: 'Ações',
      render: (r) => (
        <Stack direction="row" gap={1}>
          <CanAccess permission={PERMISSIONS.FISCAL_CERTIFICATE_TEST}>
            <Button
              size="small"
              onClick={async () => {
                try {
                  await fiscalApi.testCertificate(r.id);
                  showMessage('Teste de assinatura OK', 'success');
                  await load();
                } catch (e) {
                  showError(e);
                }
              }}
            >
              Testar
            </Button>
          </CanAccess>
          <CanAccess permission={PERMISSIONS.FISCAL_CERTIFICATE_REVOKE}>
            <Button
              size="small"
              color="error"
              onClick={async () => {
                try {
                  await fiscalApi.revokeCertificate(r.id);
                  showMessage('Certificado revogado internamente', 'success');
                  await load();
                } catch (e) {
                  showError(e);
                }
              }}
            >
              Revogar
            </Button>
          </CanAccess>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Certificados digitais"
        description="A1 com armazenamento cifrado. Arquivo e senha nunca são retornados na consulta. Download desabilitado."
      />
      <CanAccess permission={PERMISSIONS.FISCAL_CERTIFICATE_UPLOAD}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} alignItems="flex-start">
          <Button variant="outlined" component="label">
            Selecionar .pfx/.p12
            <input
              type="file"
              hidden
              accept=".pfx,.p12"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </Button>
          <Typography variant="body2">{file?.name ?? 'Nenhum arquivo'}</Typography>
          <TextField
            type="password"
            label="Senha do certificado"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            size="small"
          />
          <Button variant="contained" onClick={() => void upload()}>
            Enviar
          </Button>
        </Stack>
      </CanAccess>
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
