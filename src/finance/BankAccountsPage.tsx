import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { StatusChip } from '@/components/StatusChip';
import { financeApi, type BankAccount } from '@/finance/financeApi';

export function BankAccountsPage() {
  const { showError } = useGlobalError();
  const [rows, setRows] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await financeApi.listBankAccounts();
        setRows(res.data.data ?? []);
      } catch (e) {
        showError(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [showError]);

  const columns: DataTableColumn<BankAccount>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'bank', label: 'Banco', render: (r) => r.bankName },
    { id: 'agency', label: 'Agência', render: (r) => r.agency },
    { id: 'number', label: 'Conta', render: (r) => r.accountNumber },
    { id: 'balance', label: 'Saldo', render: (r) => String(r.currentBalance ?? 0) },
    { id: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
  ];

  return (
    <Stack spacing={2}>
      <PageHeader title="Contas bancárias" description="Saldo derivado de movimentações (Prompt 94)" />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Stack>
  );
}