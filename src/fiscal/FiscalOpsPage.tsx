import { Button, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function FiscalOpsPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId, currentStoreId } = useCurrentStore();
  const [establishmentId, setEstablishmentId] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [summary, setSummary] = useState<string>('');

  const queryDfe = async () => {
    try {
      await http.post(`/api/v1/fiscal/dfe-distribution/establishments/${establishmentId}/query`);
      showMessage('Consulta DFe enfileirada/executada', 'success');
    } catch (e) {
      showError(e);
    }
  };

  const consultStatus = async () => {
    try {
      await http.post(`/api/v1/fiscal/monitor/documents/${documentId}/consult-status`);
      showMessage('Situação consultada (sem retransmissão cega)', 'success');
    } catch (e) {
      showError(e);
    }
  };

  const retransmit = async () => {
    try {
      await http.post(`/api/v1/fiscal/monitor/documents/${documentId}/retransmit`);
      showMessage('Retransmissão segura enfileirada', 'success');
    } catch (e) {
      showError(e);
    }
  };

  const loadDashboard = async () => {
    try {
      const res = await http.get<{
        data: {
          nfeCount: number;
          nfceCount: number;
          rejectedCount: number;
          contingencyCount: number;
        };
      }>('/api/v1/fiscal/dashboard', {
        params: {
          organizationId: currentOrganizationId,
          storeId: currentStoreId || undefined,
        },
      });
      const d = res.data.data;
      setSummary(
        `NF-e ${d.nfeCount} · NFC-e ${d.nfceCount} · rejeitadas ${d.rejectedCount} · contingência ${d.contingencyCount}`,
      );
    } catch (e) {
      showError(e);
    }
  };

  const requestScience = async () => {
    try {
      await http.post('/api/v1/fiscal/dfe-distribution/manifestations', {
        establishmentId,
        accessKey,
        eventType: 'SCIENCE',
        idempotencyKey: `SCIENCE:${accessKey}:${Date.now()}`,
      });
      showMessage('Ciência registrada (transmitir em seguida)', 'success');
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Stack spacing={3}>
      <PageHeader title="Operações fiscais" description="Distribuição DFe, monitor e dashboard (143–148)" />

      <CanAccess permission={PERMISSIONS.FISCAL_REPORT_READ}>
        <Stack spacing={1}>
          <Typography variant="h6">Dashboard</Typography>
          <Button variant="outlined" onClick={loadDashboard}>
            Atualizar indicadores
          </Button>
          {summary && <Typography>{summary}</Typography>}
        </Stack>
      </CanAccess>

      <CanAccess permission={PERMISSIONS.FISCAL_DFE_DISTRIBUTION_QUERY}>
        <Stack spacing={1} direction={{ xs: 'column', md: 'row' }}>
          <TextField
            label="Estabelecimento"
            value={establishmentId}
            onChange={(e) => setEstablishmentId(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={queryDfe}>
            Consultar DFe (NSU)
          </Button>
        </Stack>
      </CanAccess>

      <CanAccess permission={PERMISSIONS.FISCAL_MANIFESTATION_MANAGE}>
        <Stack spacing={1} direction={{ xs: 'column', md: 'row' }}>
          <TextField
            label="Chave de acesso"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            fullWidth
          />
          <Button variant="outlined" onClick={requestScience}>
            Ciência
          </Button>
        </Stack>
      </CanAccess>

      <CanAccess permission={PERMISSIONS.FISCAL_MONITOR_READ}>
        <Stack spacing={1} direction={{ xs: 'column', md: 'row' }}>
          <TextField
            label="Documento fiscal"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            fullWidth
          />
          <Button variant="outlined" onClick={consultStatus}>
            Consultar situação
          </Button>
          <CanAccess permission={PERMISSIONS.FISCAL_DOCUMENT_TRANSMIT}>
            <Button variant="contained" color="warning" onClick={retransmit}>
              Retransmitir com segurança
            </Button>
          </CanAccess>
        </Stack>
      </CanAccess>

      <Typography variant="body2" color="text.secondary">
        Migração (Prompt 150): importação de histórico externo via API{' '}
        <code>/api/v1/fiscal/migration/external-history</code> — exige procedimento formal; não emite
        DFe retroativo nem gera estoque/financeiro. Ver docs FISCAL_MIGRATION_PLAN.md.
      </Typography>
    </Stack>
  );
}
