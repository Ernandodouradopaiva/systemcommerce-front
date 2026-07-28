import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { cashSessionsApi } from '@/pos/cashSessionsApi';
import { posTerminalStorage } from '@/pos/posTerminalStorage';
import { posTerminalsApi } from '@/pos/posTerminalsApi';
import type { CashSession, PosTerminal } from '@/pos/types';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { ApiClientError } from '@/utils/errors';

type PosSessionGateProps = {
  onReady: (session: CashSession, terminalId: string) => void;
};

export function PosSessionGate({ onReady }: PosSessionGateProps) {
  const { showError, showMessage } = useGlobalError();
  const [loading, setLoading] = useState(true);
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [terminalId, setTerminalId] = useState(() => posTerminalStorage.getTerminalId() ?? '');
  const [openingAmount, setOpeningAmount] = useState('100');
  const [needsOpen, setNeedsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setLoading(true);
      try {
        const available = await posTerminalsApi.listAvailable();
        if (cancelled) return;
        const list = available.data.data ?? [];
        setTerminals(list);
        const stored = posTerminalStorage.getTerminalId();
        const initial =
          (stored && list.some((t) => t.id === stored) ? stored : null) ?? list[0]?.id ?? '';
        setTerminalId(initial);

        if (!initial) {
          setNeedsOpen(false);
          return;
        }

        try {
          const current = await cashSessionsApi.getCurrent(initial);
          if (cancelled) return;
          const session = current.data.data;
          if (session && (session.status === 'OPEN' || session.status === 'CLOSING')) {
            posTerminalStorage.setTerminalId(initial);
            onReady(session, initial);
            return;
          }
          setNeedsOpen(true);
        } catch (error) {
          if (error instanceof ApiClientError && error.status === 404) {
            setNeedsOpen(true);
          } else {
            showError(error);
          }
        }
      } catch (error) {
        showError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [onReady, showError]);

  const openCash = async () => {
    if (!terminalId) {
      showMessage('Selecione um terminal', 'warning');
      return;
    }
    const amount = Number(String(openingAmount).replace(',', '.'));
    if (Number.isNaN(amount) || amount < 0) {
      showMessage('Informe um valor de abertura válido', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const response = await cashSessionsApi.open({
        terminalId,
        openingAmount: amount,
      });
      const session = response.data.data;
      posTerminalStorage.setTerminalId(terminalId);
      showMessage('Caixa aberto', 'success');
      onReady(session, terminalId);
    } catch (error) {
      showError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const checkCurrent = async () => {
    if (!terminalId) return;
    setSubmitting(true);
    try {
      const current = await cashSessionsApi.getCurrent(terminalId);
      const session = current.data.data;
      if (session) {
        posTerminalStorage.setTerminalId(terminalId);
        onReady(session, terminalId);
      } else {
        setNeedsOpen(true);
      }
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) {
        setNeedsOpen(true);
      } else {
        showError(error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="Carregando sessão" />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 3 }}>
      <Stack
        spacing={2}
        sx={{
          width: '100%',
          maxWidth: 420,
          bgcolor: 'background.paper',
          p: 3,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="h5" fontFamily='"Source Serif 4", Georgia, serif'>
          Abrir PDV
        </Typography>
        <Typography color="text.secondary">
          Selecione o terminal e abra o caixa. Saldos e totais vêm exclusivamente da API.
        </Typography>
        {terminals.length === 0 ? (
          <Alert severity="warning">
            Nenhum terminal disponível. Cadastre um terminal ativo com depósito autorizado para venda.
          </Alert>
        ) : (
          <>
            <TextField
              select
              label="Terminal"
              value={terminalId}
              onChange={(e) => setTerminalId(e.target.value)}
              fullWidth
            >
              {terminals.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.code} — {t.name} ({t.storeCode})
                </MenuItem>
              ))}
            </TextField>
            {needsOpen ? (
              <>
                <TextField
                  label="Fundo de troco (abertura)"
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                  fullWidth
                  inputProps={{ inputMode: 'decimal' }}
                />
                <Button
                  variant="contained"
                  size="large"
                  disabled={submitting}
                  onClick={() => void openCash()}
                >
                  {submitting ? 'Abrindo…' : 'Abrir caixa'}
                </Button>
              </>
            ) : (
              <Button
                variant="contained"
                size="large"
                disabled={submitting}
                onClick={() => void checkCurrent()}
              >
                Continuar
              </Button>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
