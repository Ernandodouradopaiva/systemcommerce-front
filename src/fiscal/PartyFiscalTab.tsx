import {
  Alert,
  Button,
  Checkbox,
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
import { StatusChip } from '@/components/StatusChip';
import { http } from '@/services/http';
import { useCurrentStore } from '@/storeContext/StoreContext';
import type { ApiResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

export type PartyFiscalProfile = {
  id: string;
  organizationId: string;
  partyType: 'CUSTOMER' | 'SUPPLIER';
  partyId: string;
  storeId?: string | null;
  taxpayerIndicator: string;
  stateRegistration?: string | null;
  municipalRegistration?: string | null;
  suframa?: string | null;
  finalConsumer: boolean;
  ruralProducer: boolean;
  foreignParty: boolean;
  countryCode?: string | null;
  ibgeCityCode?: string | null;
  fiscalEmail?: string | null;
  taxRegime?: string | null;
  status: string;
  validFrom: string;
  validUntil?: string | null;
};

type Props = {
  partyType: 'CUSTOMER' | 'SUPPLIER';
  partyId: string;
};

export function PartyFiscalTab({ partyType, partyId }: Props) {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId, currentStoreId } = useCurrentStore();
  const [rows, setRows] = useState<PartyFiscalProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [taxpayerIndicator, setTaxpayerIndicator] = useState('NON_CONTRIBUTOR');
  const [finalConsumer, setFinalConsumer] = useState(partyType === 'CUSTOMER');
  const [stateRegistration, setStateRegistration] = useState('');
  const [fiscalEmail, setFiscalEmail] = useState('');
  const [ibgeCityCode, setIbgeCityCode] = useState('');
  const [foreignParty, setForeignParty] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await http.get<ApiResponse<PartyFiscalProfile[]>>(
        '/api/v1/fiscal/party-profiles/by-party',
        { params: { partyType, partyId } },
      );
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
  }, [partyType, partyId]);

  const create = async () => {
    if (!currentOrganizationId) {
      showMessage('Organização não disponível', 'warning');
      return;
    }
    try {
      await http.post('/api/v1/fiscal/party-profiles', {
        organizationId: currentOrganizationId,
        partyType,
        partyId,
        storeId: null,
        taxpayerIndicator,
        stateRegistration: stateRegistration || null,
        finalConsumer,
        ruralProducer: false,
        foreignParty,
        countryCode: foreignParty ? '2496' : '1058',
        ibgeCityCode: ibgeCityCode || null,
        fiscalEmail: fiscalEmail || null,
        validFrom: new Date().toISOString().slice(0, 10),
      });
      showMessage('Perfil fiscal salvo (validações no backend)', 'success');
      await load();
    } catch (e) {
      showError(e);
    }
  };

  const columns: DataTableColumn<PartyFiscalProfile>[] = [
    { id: 'ind', label: 'Contribuinte', render: (r) => r.taxpayerIndicator },
    { id: 'ie', label: 'IE', render: (r) => r.stateRegistration ?? '—' },
    { id: 'cf', label: 'Cons. final', render: (r) => (r.finalConsumer ? 'Sim' : 'Não') },
    { id: 'ext', label: 'Exterior', render: (r) => (r.foreignParty ? 'Sim' : 'Não') },
    {
      id: 'scope',
      label: 'Escopo',
      render: (r) => (r.storeId ? `Loja ${r.storeId}` : 'Global'),
    },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Dados fiscais do {partyType === 'CUSTOMER' ? 'cliente' : 'fornecedor'}. Snapshot será copiado
        para o DFe na emissão; IE não é exigida quando juridicamente dispensada.
        {currentStoreId ? ` Loja atual: ${currentStoreId}` : ''}
      </Alert>
      <CanAccess permission={PERMISSIONS.FISCAL_PARTY_PROFILE_UPDATE}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} flexWrap="wrap" alignItems="center">
          <TextField
            select
            size="small"
            label="Indicador"
            value={taxpayerIndicator}
            onChange={(e) => setTaxpayerIndicator(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="CONTRIBUTOR">Contribuinte</MenuItem>
            <MenuItem value="EXEMPT">Isento</MenuItem>
            <MenuItem value="NON_CONTRIBUTOR">Não contribuinte</MenuItem>
            <MenuItem value="FOREIGN">Exterior</MenuItem>
          </TextField>
          <TextField
            size="small"
            label="IE"
            value={stateRegistration}
            onChange={(e) => setStateRegistration(e.target.value)}
          />
          <TextField
            size="small"
            label="IBGE"
            value={ibgeCityCode}
            onChange={(e) => setIbgeCityCode(e.target.value)}
          />
          <TextField
            size="small"
            label="E-mail fiscal"
            value={fiscalEmail}
            onChange={(e) => setFiscalEmail(e.target.value)}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={finalConsumer}
                onChange={(e) => setFinalConsumer(e.target.checked)}
              />
            }
            label="Consumidor final"
          />
          <FormControlLabel
            control={
              <Checkbox checked={foreignParty} onChange={(e) => setForeignParty(e.target.checked)} />
            }
            label="Exterior"
          />
          <Button variant="contained" onClick={() => void create()}>
            Salvar perfil
          </Button>
        </Stack>
      </CanAccess>
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
