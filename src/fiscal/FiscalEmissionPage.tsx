import { Button, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

export function FiscalEmissionPage() {
  const { showError, showMessage } = useGlobalError();
  const [saleId, setSaleId] = useState('');
  const [justification, setJustification] = useState('Cancelamento solicitado pelo operador dentro do prazo legal');
  const [documentId, setDocumentId] = useState('');

  const emitNfe = async () => {
    try {
      const res = await http.post<ApiResponse<{ id: string; status: string }>>(
        `/api/v1/fiscal/nfe/emit-from-sale/${saleId}`,
      );
      showMessage(`NF-e ${res.data.data?.id} — ${res.data.data?.status}`, 'success');
    } catch (e) {
      showError(e);
    }
  };

  const emitNfce = async () => {
    try {
      const res = await http.post<ApiResponse<{ id: string; status: string }>>(
        `/api/v1/fiscal/nfce/emit-from-sale/${saleId}`,
      );
      showMessage(`NFC-e ${res.data.data?.id} — ${res.data.data?.status}`, 'success');
    } catch (e) {
      showError(e);
    }
  };

  const openDanfe = () => {
    window.open(`${import.meta.env.VITE_API_URL}/api/v1/fiscal/documents/${documentId}/danfe?format=NFE_A4`, '_blank');
  };

  const cancel = async () => {
    try {
      await http.post('/api/v1/fiscal/cancellations', {
        documentId,
        justification,
        idempotencyKey: `CANCEL:${documentId}:${Date.now()}`,
      });
      showMessage('Cancelamento solicitado', 'success');
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Emissão e eventos fiscais"
        description="NF-e/NFC-e no backend (stub SEFAZ). Certificado e regras não vão ao navegador. PDV emite NFC-e automaticamente após o checkout quando habilitado."
      />
      <TextField
        label="ID da venda (Sale)"
        value={saleId}
        onChange={(e) => setSaleId(e.target.value)}
        fullWidth
      />
      <Stack direction="row" gap={2}>
        <CanAccess permission={PERMISSIONS.FISCAL_NFE_EMIT}>
          <Button variant="contained" onClick={() => void emitNfe()} disabled={!saleId}>
            Emitir NF-e (55)
          </Button>
        </CanAccess>
        <CanAccess permission={PERMISSIONS.FISCAL_NFCE_EMIT}>
          <Button variant="outlined" onClick={() => void emitNfce()} disabled={!saleId}>
            Emitir NFC-e (65)
          </Button>
        </CanAccess>
      </Stack>
      <TextField
        label="ID do documento fiscal"
        value={documentId}
        onChange={(e) => setDocumentId(e.target.value)}
        fullWidth
      />
      <Stack direction="row" gap={2} flexWrap="wrap">
        <CanAccess permission={PERMISSIONS.FISCAL_DANFE_PRINT}>
          <Button variant="outlined" onClick={openDanfe} disabled={!documentId}>
            Abrir DANFE
          </Button>
        </CanAccess>
        <CanAccess permission={PERMISSIONS.FISCAL_CANCEL_REQUEST}>
          <TextField
            label="Justificativa cancelamento"
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            sx={{ minWidth: 320 }}
          />
          <Button color="error" variant="contained" onClick={() => void cancel()} disabled={!documentId}>
            Solicitar cancelamento
          </Button>
        </CanAccess>
      </Stack>
    </Stack>
  );
}
