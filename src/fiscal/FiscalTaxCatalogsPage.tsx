import { MenuItem, Stack, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { fiscalApi, type FiscalTaxCatalog } from '@/fiscal/fiscalApi';

const CATALOG_TYPES = [
  'NCM',
  'CEST',
  'CFOP',
  'CST_ICMS',
  'CSOSN',
  'CST_IPI',
  'CST_PIS',
  'CST_COFINS',
  'ORIGEM_MERCADORIA',
  'UF',
  'MUNICIPIO_IBGE',
  'MODALIDADE_FRETE',
  'FINALIDADE_EMISSAO',
  'INDICADOR_PRESENCA',
  'MEIO_PAGAMENTO_FISCAL',
];

export function FiscalTaxCatalogsPage() {
  const { showError } = useGlobalError();
  const [catalogType, setCatalogType] = useState('NCM');
  const [rows, setRows] = useState<FiscalTaxCatalog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await fiscalApi.listTaxCatalogs({
          catalogType,
          onlyValidOn: new Date().toISOString().slice(0, 10),
          size: 100,
        });
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [catalogType, showError]);

  const columns: DataTableColumn<FiscalTaxCatalog>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'desc', label: 'Descrição', render: (r) => r.description },
    { id: 'uf', label: 'UF', render: (r) => r.uf ?? '—' },
    { id: 'ver', label: 'Versão', render: (r) => r.catalogVersion },
    { id: 'from', label: 'Vigência', render: (r) => r.validFrom },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Catálogos tributários"
        description="Tabelas versionadas (NCM, CFOP, CST…). Códigos descontinuados permanecem para documentos históricos."
      />
      <TextField
        select
        label="Tabela"
        value={catalogType}
        onChange={(e) => setCatalogType(e.target.value)}
        sx={{ maxWidth: 320 }}
      >
        {CATALOG_TYPES.map((t) => (
          <MenuItem key={t} value={t}>
            {t}
          </MenuItem>
        ))}
      </TextField>
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
