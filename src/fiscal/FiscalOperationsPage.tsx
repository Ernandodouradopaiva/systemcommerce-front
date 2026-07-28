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

type FiscalOperation = {
  id: string;
  code: string;
  name: string;
  natureOfOperation?: string | null;
  purpose?: string | null;
  allowedModels?: string | null;
  defaultCfop?: string | null;
  generatesFinance: boolean;
  movesStock: boolean;
  status: string;
};

export function FiscalOperationsPage() {
  const { showError } = useGlobalError();
  const { currentOrganizationId } = useCurrentStore();
  const [rows, setRows] = useState<FiscalOperation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await http.get<PageResponse<FiscalOperation>>('/api/v1/fiscal/operations', {
          params: { organizationId: currentOrganizationId, size: 100 },
        });
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [currentOrganizationId, showError]);

  const columns: DataTableColumn<FiscalOperation>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'nat', label: 'Natureza', render: (r) => r.natureOfOperation ?? '—' },
    { id: 'cfop', label: 'CFOP', render: (r) => r.defaultCfop ?? '—' },
    { id: 'models', label: 'Modelos', render: (r) => r.allowedModels ?? '—' },
    {
      id: 'flags',
      label: 'Orientação',
      render: (r) =>
        [r.generatesFinance ? 'Financeiro' : null, r.movesStock ? 'Estoque' : null]
          .filter(Boolean)
          .join(' / ') || '—',
    },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Operações fiscais"
        description="Natureza da operação e CFOP. Não movimenta estoque diretamente — apenas orienta os módulos."
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}
