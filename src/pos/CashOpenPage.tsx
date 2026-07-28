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
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PosReceiptPreviewDialog } from '@/pos/components/PosReceiptPreviewDialog';
import { cashSessionsApi } from '@/pos/cashSessionsApi';
import { PosLayout } from '@/pos/PosLayout';
import { posReceiptsApi, type PosReceipt, type PrintModel } from '@/pos/posReceiptsApi';
import { posTerminalStorage } from '@/pos/posTerminalStorage';
import { posTerminalsApi } from '@/pos/posTerminalsApi';
import type { PosTerminal } from '@/pos/types';
import { PERMISSIONS } from '@/types/permissions';
import { ApiClientError } from '@/utils/errors';

/**
 * Abertura de caixa — validação comercial na API; redireciona para /pdv.
 */
export function CashOpenPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showError, showMessage } = useGlobalError();
  const [openingReceipt, setOpeningReceipt] = useState<PosReceipt | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [terminalId, setTerminalId] = useState(() => posTerminalStorage.getTerminalId() ?? '');
  const [openingAmount, setOpeningAmount] = useState('100,00');
  const [openingNotes, setOpeningNotes] = useState('');

  const selected = terminals.find((t) => t.id === terminalId) ?? null;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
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

        if (initial) {
          try {
            const current = await cashSessionsApi.getCurrent(initial);
            if (cancelled) return;
            const session = current.data.data;
            if (session?.status === 'OPEN' || session?.status === 'CLOSING') {
              posTerminalStorage.setTerminalId(initial);
              navigate('/pdv', { replace: true });
              return;
            }
          } catch (error) {
            if (!(error instanceof ApiClientError && error.status === 404)) {
              showError(error);
            }
          }
        }
      } catch (error) {
        showError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate, showError]);

  const openCash = async () => {
    if (!terminalId || !selected) {
      showMessage('Selecione um terminal', 'warning');
      return;
    }
    const amount = Number(String(openingAmount).replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(amount) || amount < 0) {
      showMessage('Informe um valor inicial válido', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const opened = await cashSessionsApi.open({
        terminalId,
        openingAmount: amount,
        openingNotes: openingNotes.trim() || null,
      });
      posTerminalStorage.setTerminalId(terminalId);
      showMessage('Caixa aberto', 'success');
      try {
        const receipt = (
          await posReceiptsApi.get({
            type: 'OPENING',
            cashSessionId: opened.data.data.id,
          })
        ).data.data;
        setOpeningReceipt(receipt);
      } catch {
        navigate('/pdv', { replace: true });
      }
    } catch (error) {
      showError(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PosLayout>
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
          <CircularProgress aria-label="Carregando abertura" />
        </Box>
      </PosLayout>
    );
  }

  return (
    <PosLayout>
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 2 }}>
        <Stack
          spacing={2}
          sx={{
            width: '100%',
            maxWidth: 520,
            bgcolor: 'background.paper',
            p: 3,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
          data-testid="cash-open-form"
        >
          <Typography variant="h4" fontFamily='"Source Serif 4", Georgia, serif'>
            Abertura de caixa
          </Typography>
          <Typography color="text.secondary">
            Confirme os dados. A API valida terminal, permissões e sessão ativa.
          </Typography>

          <TextField
            label="Operador"
            value={user?.name ?? '—'}
            fullWidth
            InputProps={{ readOnly: true }}
          />

          {terminals.length === 0 ? (
            <Alert severity="warning">Nenhum terminal disponível para abertura.</Alert>
          ) : (
            <>
              <TextField
                select
                label="Terminal"
                value={terminalId}
                onChange={(e) => setTerminalId(e.target.value)}
                fullWidth
                required
              >
                {terminals.map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.code} — {t.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Loja"
                value={selected ? `${selected.storeCode} — ${selected.storeName}` : '—'}
                fullWidth
                InputProps={{ readOnly: true }}
              />
              <TextField
                label="Depósito"
                value={
                  selected ? `${selected.warehouseCode} — ${selected.warehouseName}` : '—'
                }
                fullWidth
                InputProps={{ readOnly: true }}
              />
              <TextField
                label="Valor inicial"
                value={openingAmount}
                onChange={(e) => setOpeningAmount(e.target.value)}
                fullWidth
                required
                inputProps={{ inputMode: 'decimal', 'data-testid': 'cash-open-amount' }}
              />
              <TextField
                label="Observação"
                value={openingNotes}
                onChange={(e) => setOpeningNotes(e.target.value)}
                fullWidth
                multiline
                minRows={2}
              />
              <CanAccess permission={PERMISSIONS.POS_OPEN_CASH}>
                <Button
                  variant="contained"
                  size="large"
                  disabled={submitting || !terminalId}
                  onClick={() => void openCash()}
                  data-testid="cash-open-confirm"
                >
                  {submitting ? 'Abrindo…' : 'Confirmar abertura'}
                </Button>
              </CanAccess>
            </>
          )}

          <Button component={RouterLink} to="/dashboard" color="inherit">
            Voltar ao sistema
          </Button>
        </Stack>
      </Box>
      <PosReceiptPreviewDialog
        open={Boolean(openingReceipt)}
        receipt={openingReceipt}
        terminalPrintModel={(selected?.printModel as PrintModel | null | undefined) ?? null}
        onClose={() => {
          setOpeningReceipt(null);
          navigate('/pdv', { replace: true });
        }}
      />
    </PosLayout>
  );
}
