import {
  Box,
  Collapse,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { AUDIT_ACTION_OPTIONS, AUDIT_MODULE_OPTIONS, auditActionLabel, formatJsonPreview } from '@/audit/auditLabels';
import { useAuditLogsQuery } from '@/audit/useAuditLogs';
import type { AuditLog } from '@/audit/types';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { formatDateTime, localInputToIso } from '@/inventory/inventoryLabels';

export function AuditLogsPage() {
  const { showError } = useGlobalError();
  const [module, setModule] = useState('');
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [userId, setUserId] = useState('');
  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [applied, setApplied] = useState({
    module: '',
    action: '',
    entity: '',
    userId: '',
    from: '',
    to: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      module: applied.module || undefined,
      action: applied.action || undefined,
      entity: applied.entity || undefined,
      userId: applied.userId || undefined,
      from: applied.from || undefined,
      to: applied.to || undefined,
    }),
    [page, rowsPerPage, applied],
  );

  const query = useAuditLogsQuery(params);

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const rows = query.data?.data ?? [];
  const total = query.data?.page.totalElements ?? 0;
  const expandedRow = rows.find((row) => row.id === expandedId) ?? null;

  const columns: DataTableColumn<AuditLog>[] = [
    {
      id: 'performedAt',
      label: 'Data',
      render: (row) => formatDateTime(row.performedAt),
    },
    {
      id: 'module',
      label: 'Módulo',
      render: (row) => row.module,
    },
    {
      id: 'action',
      label: 'Ação',
      render: (row) => auditActionLabel(row.action),
    },
    {
      id: 'entity',
      label: 'Entidade',
      render: (row) => row.entityName,
    },
    {
      id: 'entityId',
      label: 'Identificador',
      render: (row) => row.entityId ?? '—',
    },
    {
      id: 'store',
      label: 'Loja',
      render: (row) => row.storeId ?? '—',
    },
    {
      id: 'user',
      label: 'Usuário',
      render: (row) => row.performedByLogin || row.performedByName || '—',
    },
    {
      id: 'ip',
      label: 'IP',
      render: (row) => row.ipAddress ?? '—',
    },
    {
      id: 'details',
      label: 'Detalhes',
      render: (row) => row.details ?? '—',
    },
  ];

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4">Auditoria</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Trilha de eventos do sistema. Dados sensíveis (senha, token, cartão) não são registrados.
        </Typography>
      </Box>

      <FilterBar
        onApply={() => {
          setApplied({
            module,
            action,
            entity: entity.trim(),
            userId: userId.trim(),
            from: localInputToIso(fromLocal) ?? '',
            to: localInputToIso(toLocal) ?? '',
          });
          setPage(0);
        }}
        onClear={() => {
          setModule('');
          setAction('');
          setEntity('');
          setUserId('');
          setFromLocal('');
          setToLocal('');
          setApplied({ module: '', action: '', entity: '', userId: '', from: '', to: '' });
          setPage(0);
        }}
      >
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel id="audit-module-label">Módulo</InputLabel>
          <Select
            labelId="audit-module-label"
            label="Módulo"
            value={module}
            onChange={(event) => setModule(event.target.value)}
          >
            <MenuItem value="">Todos</MenuItem>
            {AUDIT_MODULE_OPTIONS.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="audit-action-label">Ação</InputLabel>
          <Select
            labelId="audit-action-label"
            label="Ação"
            value={action}
            onChange={(event) => setAction(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {AUDIT_ACTION_OPTIONS.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          size="small"
          label="Entidade"
          placeholder="Customer, Sale…"
          value={entity}
          onChange={(event) => setEntity(event.target.value)}
        />
        <TextField
          size="small"
          label="Usuário (UUID)"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          sx={{ minWidth: 280 }}
        />
        <TextField
          size="small"
          label="De"
          type="datetime-local"
          value={fromLocal}
          onChange={(event) => setFromLocal(event.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          size="small"
          label="Até"
          type="datetime-local"
          value={toLocal}
          onChange={(event) => setToLocal(event.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </FilterBar>

      {query.isLoading ? <InlineLoader label="Carregando auditoria…" /> : null}

      {!query.isLoading ? (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row.id}
            onRowClick={(row) => setExpandedId((current) => (current === row.id ? null : row.id))}
            emptyMessage="Nenhum evento encontrado para os filtros informados."
          />

          {expandedRow ? (
            <Collapse in unmountOnExit>
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  bgcolor: 'action.hover',
                  borderRadius: 1,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 1, fontFamily: 'inherit' }}>
                  Correlation ID: {expandedRow.correlationId ?? '—'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Dados anteriores
                </Typography>
                <Box component="pre" sx={{ m: 0, mb: 1.5 }}>
                  {formatJsonPreview(expandedRow.oldValues)}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  Dados posteriores
                </Typography>
                <Box component="pre" sx={{ m: 0 }}>
                  {formatJsonPreview(expandedRow.newValues)}
                </Box>
              </Box>
            </Collapse>
          ) : null}

          <ServerPagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalElements={total}
            onPageChange={setPage}
            onRowsPerPageChange={(size) => {
              setRowsPerPage(size);
              setPage(0);
            }}
          />
        </>
      ) : null}
    </Stack>
  );
}
