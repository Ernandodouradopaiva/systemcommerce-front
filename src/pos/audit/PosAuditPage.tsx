import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { ServerPagination } from '@/components/ServerPagination';
import { localInputToIso } from '@/inventory/inventoryLabels';
import {
  POS_AUDIT_EVENT_OPTIONS,
  POS_AUDIT_OUTCOME_OPTIONS,
  posAuditApi,
  type PosAuditLog,
} from '@/pos/audit/posAuditApi';

function outcomeColor(outcome?: string | null): 'success' | 'error' | 'warning' | 'default' {
  switch (outcome) {
    case 'SUCCESS':
      return 'success';
    case 'DENIED':
    case 'FAILED':
      return 'error';
    case 'ATTEMPT':
      return 'warning';
    default:
      return 'default';
  }
}

/**
 * Auditoria do PDV — eventos oficiais da API com filtros e paginação no servidor.
 * Sem exibição de senhas/tokens/CVV (sanitizados no backend).
 */
export function PosAuditPage() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const { showError } = useGlobalError();

  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const [storeId, setStoreId] = useState('');
  const [terminalId, setTerminalId] = useState('');
  const [cashSessionId, setCashSessionId] = useState('');
  const [saleId, setSaleId] = useState('');
  const [operatorId, setOperatorId] = useState('');
  const [eventCode, setEventCode] = useState('');
  const [outcome, setOutcome] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<PosAuditLog[]>([]);
  const [totalElements, setTotalElements] = useState(0);

  const [applied, setApplied] = useState({
    from: '',
    to: '',
    storeId: '',
    terminalId: '',
    cashSessionId: '',
    saleId: '',
    operatorId: '',
    eventCode: '',
    outcome: '',
  });

  const params = useMemo(
    () => ({
      page,
      size: rowsPerPage,
      from: applied.from || undefined,
      to: applied.to || undefined,
      storeId: applied.storeId || undefined,
      terminalId: applied.terminalId || undefined,
      cashSessionId: applied.cashSessionId || undefined,
      saleId: applied.saleId || undefined,
      operatorId: applied.operatorId || undefined,
      eventCode: applied.eventCode || undefined,
      outcome: applied.outcome || undefined,
    }),
    [page, rowsPerPage, applied],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const response = await posAuditApi.list(params);
        if (cancelled) return;
        setRows(response.data.data ?? []);
        setTotalElements(response.data.page?.totalElements ?? 0);
      } catch (error) {
        if (!cancelled) showError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params, showError]);

  const applyFilters = () => {
    setApplied({
      from: fromLocal ? localInputToIso(fromLocal) || '' : '',
      to: toLocal ? localInputToIso(toLocal) || '' : '',
      storeId: storeId.trim(),
      terminalId: terminalId.trim(),
      cashSessionId: cashSessionId.trim(),
      saleId: saleId.trim(),
      operatorId: operatorId.trim(),
      eventCode,
      outcome,
    });
    setPage(0);
  };

  const clearFilters = () => {
    setFromLocal('');
    setToLocal('');
    setStoreId('');
    setTerminalId('');
    setCashSessionId('');
    setSaleId('');
    setOperatorId('');
    setEventCode('');
    setOutcome('');
    setApplied({
      from: '',
      to: '',
      storeId: '',
      terminalId: '',
      cashSessionId: '',
      saleId: '',
      operatorId: '',
      eventCode: '',
      outcome: '',
    });
    setPage(0);
  };

  const columns: DataTableColumn<PosAuditLog>[] = [
    {
      id: 'performedAt',
      label: 'Data',
      render: (r) => new Date(r.performedAt).toLocaleString('pt-BR'),
    },
    {
      id: 'eventCode',
      label: 'Evento',
      render: (r) => r.eventCode ?? '—',
    },
    {
      id: 'outcome',
      label: 'Resultado',
      render: (r) =>
        r.outcome ? <Chip size="small" label={r.outcome} color={outcomeColor(r.outcome)} /> : '—',
    },
    {
      id: 'operator',
      label: 'Operador',
      render: (r) => r.operatorName ?? r.performedByName ?? '—',
    },
    {
      id: 'authorizer',
      label: 'Autorizador',
      render: (r) => r.authorizedByName ?? '—',
    },
    {
      id: 'sale',
      label: 'Venda',
      render: (r) => (r.saleId ? r.saleId.slice(0, 8) : '—'),
    },
    {
      id: 'session',
      label: 'Sessão',
      render: (r) => (r.cashSessionId ? r.cashSessionId.slice(0, 8) : '—'),
    },
    {
      id: 'details',
      label: 'Detalhes',
      render: (r) => r.details ?? '—',
    },
    {
      id: 'correlation',
      label: 'Correlation',
      render: (r) => r.correlationId ?? '—',
    },
  ];

  return (
    <Paper sx={{ p: { xs: 2, md: 3 } }} data-testid="pos-audit-page">
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4">Auditoria do PDV</Typography>
          <Typography color="text.secondary">
            Trilha operacional (loja, terminal, sessão, venda, resultado). Dados sensíveis
            redactados na API.
          </Typography>
        </Box>

        <FilterBar onApply={applyFilters} onClear={clearFilters}>
          <TextField
            label="De"
            type="datetime-local"
            size="small"
            value={fromLocal}
            onChange={(e) => setFromLocal(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: compact ? '100%' : 200 }}
          />
          <TextField
            label="Até"
            type="datetime-local"
            size="small"
            value={toLocal}
            onChange={(e) => setToLocal(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: compact ? '100%' : 200 }}
          />
          <FormControl size="small" sx={{ minWidth: compact ? '100%' : 200 }}>
            <InputLabel>Evento</InputLabel>
            <Select
              label="Evento"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {POS_AUDIT_EVENT_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: compact ? '100%' : 160 }}>
            <InputLabel>Resultado</InputLabel>
            <Select
              label="Resultado"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {POS_AUDIT_OUTCOME_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Loja (UUID)"
            size="small"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            sx={{ minWidth: compact ? '100%' : 220 }}
          />
          <TextField
            label="Terminal (UUID)"
            size="small"
            value={terminalId}
            onChange={(e) => setTerminalId(e.target.value)}
            sx={{ minWidth: compact ? '100%' : 220 }}
          />
          <TextField
            label="Sessão (UUID)"
            size="small"
            value={cashSessionId}
            onChange={(e) => setCashSessionId(e.target.value)}
            sx={{ minWidth: compact ? '100%' : 220 }}
          />
          <TextField
            label="Venda (UUID)"
            size="small"
            value={saleId}
            onChange={(e) => setSaleId(e.target.value)}
            sx={{ minWidth: compact ? '100%' : 220 }}
          />
          <TextField
            label="Operador (UUID)"
            size="small"
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            sx={{ minWidth: compact ? '100%' : 220 }}
          />
        </FilterBar>

        {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}

        <ServerPagination
          page={page}
          rowsPerPage={rowsPerPage}
          totalElements={totalElements}
          onPageChange={setPage}
          onRowsPerPageChange={(size) => {
            setRowsPerPage(size);
            setPage(0);
          }}
        />
      </Stack>
    </Paper>
  );
}
