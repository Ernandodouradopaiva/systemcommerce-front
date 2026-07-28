import {
  Alert,
  Button,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { StatusChip } from '@/components/StatusChip';
import { fiscalApi, type ProductFiscalProfile } from '@/fiscal/fiscalApi';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

type Props = {
  productId: string;
};

export function ProductFiscalTab({ productId }: Props) {
  const { showError, showMessage } = useGlobalError();
  const { currentOrganizationId } = useCurrentStore();
  const [rows, setRows] = useState<ProductFiscalProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [ncmCode, setNcmCode] = useState('22021000');
  const [originCode, setOriginCode] = useState('0');
  const [cestCode, setCestCode] = useState('');
  const [commercialUom, setCommercialUom] = useState('UN');
  const [taxableUom, setTaxableUom] = useState('UN');
  const [conversionFactor, setConversionFactor] = useState('1');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fiscalApi.listProductProfiles(productId);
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
  }, [productId]);

  const create = async () => {
    if (!currentOrganizationId) {
      showMessage('Organização da loja não disponível', 'warning');
      return;
    }
    try {
      await fiscalApi.createProductProfile({
        productId,
        organizationId: currentOrganizationId,
        ncmCode,
        cestCode: cestCode || null,
        originCode,
        commercialUom,
        taxableUom,
        conversionFactor: Number(conversionFactor) || 1,
        validFrom: new Date().toISOString().slice(0, 10),
      });
      showMessage('Perfil fiscal criado (cálculos oficiais só no backend)', 'success');
      await load();
    } catch (e) {
      showError(e);
    }
  };

  const columns: DataTableColumn<ProductFiscalProfile>[] = [
    { id: 'ncm', label: 'NCM', render: (r) => r.ncmCode },
    { id: 'cest', label: 'CEST', render: (r) => r.cestCode ?? '—' },
    { id: 'orig', label: 'Origem', render: (r) => r.originCode },
    {
      id: 'uom',
      label: 'UOM',
      render: (r) => `${r.commercialUom ?? '—'} → ${r.taxableUom ?? '—'} (×${r.conversionFactor})`,
    },
    { id: 'scope', label: 'Escopo', render: (r) => (r.storeId ? `Loja ${r.storeId}` : r.uf ? `UF ${r.uf}` : 'Global') },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
    {
      id: 'actions',
      label: '',
      render: (r) => (
        <CanAccess permission={PERMISSIONS.FISCAL_PRODUCT_PROFILE_UPDATE}>
          <Button
            size="small"
            onClick={async () => {
              try {
                if (r.status === 'ACTIVE') {
                  await fiscalApi.inactivateProductProfile(r.id);
                } else {
                  await fiscalApi.activateProductProfile(r.id);
                }
                await load();
              } catch (e) {
                showError(e);
              }
            }}
          >
            {r.status === 'ACTIVE' ? 'Inativar' : 'Ativar'}
          </Button>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Classificação fiscal do produto. Fórmulas tributárias oficiais permanecem no backend; alterações
        não modificam documentos já autorizados.
      </Alert>
      <CanAccess permission={PERMISSIONS.FISCAL_PRODUCT_PROFILE_UPDATE}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} flexWrap="wrap">
          <TextField label="NCM" value={ncmCode} onChange={(e) => setNcmCode(e.target.value)} size="small" />
          <TextField label="CEST" value={cestCode} onChange={(e) => setCestCode(e.target.value)} size="small" />
          <TextField
            label="Origem"
            value={originCode}
            onChange={(e) => setOriginCode(e.target.value)}
            size="small"
          />
          <TextField
            label="UOM comercial"
            value={commercialUom}
            onChange={(e) => setCommercialUom(e.target.value)}
            size="small"
          />
          <TextField
            label="UOM tributável"
            value={taxableUom}
            onChange={(e) => setTaxableUom(e.target.value)}
            size="small"
          />
          <TextField
            label="Fator"
            value={conversionFactor}
            onChange={(e) => setConversionFactor(e.target.value)}
            size="small"
          />
          <Button variant="contained" onClick={() => void create()}>
            Adicionar perfil
          </Button>
        </Stack>
      </CanAccess>
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
