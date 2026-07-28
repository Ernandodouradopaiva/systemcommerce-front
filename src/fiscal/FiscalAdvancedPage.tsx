import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

export function FiscalAdvancedPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId, currentStoreId } = useCurrentStore();
  const [documentId, setDocumentId] = useState('');
  const [cceText, setCceText] = useState(
    'Corrigir informação complementar do pedido conforme solicitação do cliente.',
  );
  const [xmlText, setXmlText] = useState('');
  const [establishmentId, setEstablishmentId] = useState('');
  const [mode, setMode] = useState('OFFLINE_NFCE');

  const requestCce = async () => {
    try {
      await http.post('/api/v1/fiscal/correction-letters', {
        documentId,
        correctionText: cceText,
        idempotencyKey: `CCE:${documentId}:${Date.now()}`,
      });
      showMessage('CC-e criada (somente NF-e 55)', 'success');
    } catch (e) {
      showError(e);
    }
  };

  const activateContingency = async () => {
    try {
      await http.post('/api/v1/fiscal/contingencies/activate', {
        establishmentId,
        model: '65',
        environment: 'HOMOLOGATION',
        mode,
        reason: 'Ativação manual pelo operador — indisponibilidade SEFAZ',
        triggerKind: 'MANUAL',
      });
      showMessage('Contingência ativada', 'success');
    } catch (e) {
      showError(e);
    }
  };

  const importIncoming = async () => {
    if (!currentOrganizationId || !currentStoreId) {
      showMessage('Selecione a loja', 'warning');
      return;
    }
    try {
      await http.post('/api/v1/fiscal/incoming/import', {
        organizationId: currentOrganizationId,
        storeId: currentStoreId,
        xmlContent: xmlText,
      });
      showMessage('XML importado (imutável)', 'success');
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Fiscal avançado"
        description="CC-e, contingência e entrada de XML. NFC-e não admite CC-e. Estoque de compras continua no recebimento."
      />

      <Stack spacing={1}>
        <strong>Carta de Correção (NF-e)</strong>
        <TextField
          label="Documento fiscal ID"
          value={documentId}
          onChange={(e) => setDocumentId(e.target.value)}
          fullWidth
        />
        <TextField
          label="Texto da correção"
          value={cceText}
          onChange={(e) => setCceText(e.target.value)}
          multiline
          minRows={2}
          fullWidth
        />
        <CanAccess permission={PERMISSIONS.FISCAL_CCE_REQUEST}>
          <Button variant="contained" onClick={() => void requestCce()} disabled={!documentId}>
            Solicitar CC-e
          </Button>
        </CanAccess>
      </Stack>

      <Stack spacing={1}>
        <strong>Contingência</strong>
        <TextField
          label="Estabelecimento ID"
          value={establishmentId}
          onChange={(e) => setEstablishmentId(e.target.value)}
          fullWidth
        />
        <TextField select label="Modo" value={mode} onChange={(e) => setMode(e.target.value)}>
          <MenuItem value="OFFLINE_NFCE">Offline NFC-e</MenuItem>
          <MenuItem value="SVC">SVC</MenuItem>
          <MenuItem value="EPEC">EPEC</MenuItem>
          <MenuItem value="OTHER">Outro</MenuItem>
        </TextField>
        <CanAccess permission={PERMISSIONS.FISCAL_CONTINGENCY_MANAGE}>
          <Button variant="outlined" onClick={() => void activateContingency()} disabled={!establishmentId}>
            Ativar contingência
          </Button>
        </CanAccess>
      </Stack>

      <Stack spacing={1}>
        <strong>Entrada fiscal (XML fornecedor)</strong>
        <TextField
          label="XML"
          value={xmlText}
          onChange={(e) => setXmlText(e.target.value)}
          multiline
          minRows={4}
          fullWidth
        />
        <CanAccess permission={PERMISSIONS.FISCAL_INCOMING_IMPORT}>
          <Button variant="contained" onClick={() => void importIncoming()} disabled={!xmlText}>
            Importar XML
          </Button>
        </CanAccess>
      </Stack>
    </Stack>
  );
}
