import { Button, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type FinancialAccount } from '@/finance/financeApi';
import { PERMISSIONS } from '@/types/permissions';

function flatten(nodes: FinancialAccount[], depth = 0): (FinancialAccount & { depth: number })[] {
  const rows: (FinancialAccount & { depth: number })[] = [];
  for (const n of nodes) {
    rows.push({ ...n, depth });
    if (n.children?.length) rows.push(...flatten(n.children, depth + 1));
  }
  return rows;
}

export function FinancialAccountsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<(FinancialAccount & { depth: number })[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await financeApi.treeAccounts();
      setRows(flatten(res.data.data ?? []));
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // Carrega a árvore uma vez ao montar; refresh manual via botão.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: DataTableColumn<FinancialAccount & { depth: number }>[] = [
    { id: 'code', label: 'Código', render: (r) => `${'—'.repeat(r.depth)} ${r.code}` },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'type', label: 'Tipo', render: (r) => r.accountType },
    { id: 'nature', label: 'Natureza', render: (r) => r.nature },
    { id: 'posting', label: 'Lançável', render: (r) => (r.acceptsPosting ? 'Sim' : 'Não') },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Plano de contas" description="Hierarquia financeira (Prompt 92)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
      <CanAccess anyOf={[PERMISSIONS.FINANCIAL_ACCOUNT_STATUS_MANAGE]}>
        <Typography variant="body2" color="text.secondary">
          Ativação/inativação e reorganização via API — históricos preservados.
        </Typography>
      </CanAccess>
      <Button onClick={() => void load()}>Atualizar</Button>
    </Stack>
  );
}