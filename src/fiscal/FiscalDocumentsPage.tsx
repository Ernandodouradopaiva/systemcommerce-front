import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { http } from '@/services/http';
import { useCurrentStore } from '@/storeContext/StoreContext';
import type { PageResponse } from '@/types/api';

type FiscalDocument = {
  id: string;
  model: string;
  series: string;
  number: number;
  accessKey?: string | null;
  environment: string;
  status: string;
  totalInvoice?: number | string | null;
  originDocumentType?: string | null;
};

export function FiscalDocumentsPage() {
  const { showError } = useGlobalError();
  const { currentStoreId, currentOrganizationId } = useCurrentStore();
  const [rows, setRows] = useState<FiscalDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await http.get<PageResponse<FiscalDocument>>('/api/v1/fiscal/documents', {
          params: {
            organizationId: currentOrganizationId,
            storeId: currentStoreId,
            size: 50,
          },
        });
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [currentOrganizationId, currentStoreId, showError]);

  const columns: DataTableColumn<FiscalDocument>[] = [
    { id: 'model', label: 'Modelo', render: (r) => r.model },
    { id: 'num', label: 'Série/Nº', render: (r) => `${r.series}-${r.number}` },
    { id: 'env', label: 'Ambiente', render: (r) => r.environment },
    { id: 'key', label: 'Chave', render: (r) => r.accessKey ?? '—' },
    { id: 'total', label: 'Total', render: (r) => String(r.totalInvoice ?? '—') },
    { id: 'origin', label: 'Origem', render: (r) => r.originDocumentType ?? '—' },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Documentos fiscais"
        description="Base comum NF-e/NFC-e. Documento autorizado é imutável; status interno ≠ cStat SEFAZ."
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
