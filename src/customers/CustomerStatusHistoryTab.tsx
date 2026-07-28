import { Chip, Stack } from '@mui/material';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { PageLoader } from '@/components/PageLoader';
import { statusLabel } from '@/customers/customerMappers';
import type { CustomerStatusHistoryEntry } from '@/customers/types';
import { useCustomerStatusHistoryQuery } from '@/customers/useCustomers';

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('pt-BR');
}

function statusChipColor(status: string): 'success' | 'error' | 'default' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'BLOCKED') return 'error';
  return 'default';
}

export function CustomerStatusHistoryTab({ customerId }: { customerId: string }) {
  const query = useCustomerStatusHistoryQuery(customerId);

  const columns: DataTableColumn<CustomerStatusHistoryEntry>[] = [
    { id: 'date', label: 'Data', render: (row) => formatDateTime(row.changedAt) },
    {
      id: 'previous',
      label: 'De',
      render: (row) =>
        row.previousStatus ? (
          <Chip size="small" label={statusLabel(row.previousStatus)} color={statusChipColor(row.previousStatus)} />
        ) : (
          '—'
        ),
    },
    {
      id: 'new',
      label: 'Para',
      render: (row) => (
        <Chip size="small" label={statusLabel(row.newStatus)} color={statusChipColor(row.newStatus)} />
      ),
    },
    { id: 'reason', label: 'Motivo', render: (row) => row.reason ?? '—' },
    { id: 'user', label: 'Responsável', render: (row) => row.changedByUserName ?? '—' },
  ];

  if (query.isLoading) {
    return <PageLoader label="Carregando histórico..." />;
  }

  return (
    <Stack spacing={2}>
      <DataTable
        ariaLabel="Histórico de status do cliente"
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhuma mudança de status registrada ainda."
      />
    </Stack>
  );
}
