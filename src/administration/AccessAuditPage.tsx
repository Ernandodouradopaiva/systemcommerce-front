import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type AuditEvent = {
  id: string;
  eventType: string;
  result: string;
  actorUserId?: string;
  targetUserId?: string;
  permissionCode?: string;
  reason?: string;
  ipAddress?: string;
  correlationId?: string;
  occurredAt: string;
};

type PageResult = {
  content?: AuditEvent[];
  data?: AuditEvent[];
  totalElements?: number;
  page?: { totalElements: number; number: number; size: number };
};

export function AccessAuditPage() {
  const { showError } = useGlobalError();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventType, setEventType] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await http.get<ApiResponse<PageResult> | PageResult>('/api/v1/access-governance/audit', {
        params: { eventType: eventType || undefined, page, size },
      });
      const payload = (res.data as ApiResponse<PageResult>).data ?? (res.data as PageResult);
      const rows = payload.content ?? payload.data ?? [];
      setEvents(Array.isArray(rows) ? rows : []);
      setTotal(payload.totalElements ?? payload.page?.totalElements ?? rows.length);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }, [eventType, page, size, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && events.length === 0) return <PageLoader />;

  return (
    <Box>
      <Typography variant="h5" mb={2}>
        Auditoria de acesso
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            label="Tipo de evento"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            fullWidth
          />
        </Stack>
      </Paper>
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Data</TableCell>
              <TableCell>Evento</TableCell>
              <TableCell>Resultado</TableCell>
              <TableCell>Permissão</TableCell>
              <TableCell>Motivo</TableCell>
              <TableCell>IP</TableCell>
              <TableCell>Correlation</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.map((e) => (
              <TableRow key={e.id}>
                <TableCell>{new Date(e.occurredAt).toLocaleString('pt-BR')}</TableCell>
                <TableCell>{e.eventType}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={e.result}
                    color={e.result === 'DENIED' ? 'error' : 'default'}
                  />
                </TableCell>
                <TableCell>{e.permissionCode ?? '—'}</TableCell>
                <TableCell>{e.reason ?? '—'}</TableCell>
                <TableCell>{e.ipAddress ?? '—'}</TableCell>
                <TableCell>{e.correlationId ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={size}
          onRowsPerPageChange={(e) => {
            setSize(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    </Box>
  );
}
