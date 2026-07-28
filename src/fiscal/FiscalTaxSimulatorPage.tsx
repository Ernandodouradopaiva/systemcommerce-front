import { Button, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import { useCurrentStore } from '@/storeContext/StoreContext';
import type { ApiResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

type TaxCalcResult = {
  id: string;
  simulation: boolean;
  totalProducts: number | string;
  totalTax: number | string;
  traceSummary?: string | null;
  items?: Array<{ lineNumber: number; totalAmount: number | string; taxBreakdownJson?: string }>;
  traces?: Array<{ stepOrder: number; message: string }>;
};

export function FiscalTaxSimulatorPage() {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId, currentStoreId } = useCurrentStore();
  const [ncm, setNcm] = useState('22021000');
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState('10.00');
  const [result, setResult] = useState<TaxCalcResult | null>(null);

  const simulate = async () => {
    if (!currentOrganizationId || !currentStoreId) {
      showMessage('Selecione a loja de trabalho', 'warning');
      return;
    }
    try {
      const res = await http.post<ApiResponse<TaxCalcResult>>('/api/v1/fiscal/tax-calculations/simulate', {
        organizationId: currentOrganizationId,
        storeId: currentStoreId,
        issuedOn: new Date().toISOString().slice(0, 10),
        operationCode: 'VENDA_CONSUMIDOR',
        channel: 'ERP',
        originUf: 'CE',
        destinationUf: 'CE',
        purpose: 'SALE',
        finalConsumer: true,
        taxpayerIndicator: 'NON_CONTRIBUTOR',
        items: [
          {
            ncm,
            originCode: '0',
            quantity: Number(qty),
            unitPrice: Number(price),
          },
        ],
      });
      setResult(res.data.data);
      showMessage('Simulação concluída (sem emitir DFe)', 'success');
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Simulador tributário"
        description="Motor fiscal no backend. Nenhuma fórmula oficial no frontend. Simulação não efetiva documento."
      />
      <CanAccess permission={PERMISSIONS.FISCAL_TAX_ENGINE_CALCULATE}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2}>
          <TextField label="NCM" value={ncm} onChange={(e) => setNcm(e.target.value)} size="small" />
          <TextField label="Qtd" value={qty} onChange={(e) => setQty(e.target.value)} size="small" />
          <TextField
            label="Preço unit."
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            size="small"
          />
          <Button variant="contained" onClick={() => void simulate()}>
            Simular
          </Button>
        </Stack>
      </CanAccess>
      {result ? (
        <Stack spacing={1}>
          <div>
            Total produtos: {String(result.totalProducts)} | Total tributos: {String(result.totalTax)}
          </div>
          <div>{result.traceSummary}</div>
          <ul>
            {(result.traces ?? []).map((t) => (
              <li key={t.stepOrder}>
                [{t.stepOrder}] {t.message}
              </li>
            ))}
          </ul>
        </Stack>
      ) : null}
    </Stack>
  );
}
