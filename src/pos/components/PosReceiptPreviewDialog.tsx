import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  posReceiptsApi,
  resolveLayout,
  type PosReceipt,
  type PrintModel,
  type ReceiptPrintLayout,
  type ReceiptPrintType,
} from '@/pos/posReceiptsApi';
import { buildReceiptHtml, openReceiptPreview, printReceiptBrowser } from '@/pos/receiptPrint';
import { toApiErrorResponse } from '@/utils/errors';

type Props = {
  open: boolean;
  onClose: () => void;
  receipt: PosReceipt | null;
  /** Layout preferido do terminal (configuração). */
  terminalPrintModel?: PrintModel | null;
  /** Se true, exige motivo e chama /reprint. */
  reprintMode?: boolean;
  defaultCopies?: number;
  onPrinted?: (receipt: PosReceipt) => void;
};

export function PosReceiptPreviewDialog({
  open,
  onClose,
  receipt,
  terminalPrintModel,
  reprintMode = false,
  defaultCopies = 1,
  onPrinted,
}: Props) {
  const [layout, setLayout] = useState<ReceiptPrintLayout>(
    resolveLayout(terminalPrintModel ?? receipt?.suggestedLayout),
  );
  const [copies, setCopies] = useState(defaultCopies);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!receipt) {
    return null;
  }

  const previewHtml = buildReceiptHtml(receipt, layout);

  async function handlePrint() {
    if (!receipt) return;
    setBusy(true);
    setError(null);
    try {
      let official: PosReceipt;
      if (reprintMode) {
        if (!reason.trim()) {
          setError('Informe o motivo da reimpressão');
          setBusy(false);
          return;
        }
        const res = await posReceiptsApi.reprint({
          originalLogId: receipt.printLogId,
          type: receipt.type as ReceiptPrintType,
          saleId: receipt.sale?.id,
          paymentId: receipt.paymentDetail?.paymentId,
          cashSessionId: receipt.sale?.cashSessionId ?? receipt.sessionClose?.sessionId,
          cashMovementId: receipt.cashMovement?.id,
          saleCancellationId: receipt.cancellation?.id,
          layout,
          copies,
          reason: reason.trim(),
        });
        official = res.data.data;
      } else {
        const res = await posReceiptsApi.print({
          type: receipt.type as ReceiptPrintType,
          saleId: receipt.sale?.id,
          paymentId: receipt.paymentDetail?.paymentId,
          cashSessionId: receipt.sale?.cashSessionId ?? receipt.sessionClose?.sessionId,
          cashMovementId: receipt.cashMovement?.id,
          saleCancellationId: receipt.cancellation?.id,
          layout,
          copies,
        });
        official = res.data.data;
      }
      printReceiptBrowser(official, layout);
      onPrinted?.(official);
      onClose();
    } catch (e) {
      setError(toApiErrorResponse(e).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{reprintMode ? 'Reimpressão de comprovante' : 'Visualizar comprovante'}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="layout-label">Layout</InputLabel>
              <Select
                labelId="layout-label"
                label="Layout"
                value={layout}
                onChange={(e) => setLayout(e.target.value as ReceiptPrintLayout)}
              >
                <MenuItem value="THERMAL_58">Térmica 58 mm</MenuItem>
                <MenuItem value="THERMAL_80">Térmica 80 mm</MenuItem>
                <MenuItem value="A4">A4 (contingência)</MenuItem>
              </Select>
            </FormControl>
            <TextField
              size="small"
              type="number"
              label="Vias"
              value={copies}
              onChange={(e) => setCopies(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
              inputProps={{ min: 1, max: 10 }}
              sx={{ width: 100 }}
            />
          </Stack>
          {reprintMode ? (
            <TextField
              label="Motivo da reimpressão"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              fullWidth
              multiline
              minRows={2}
            />
          ) : null}
          {error ? (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          ) : null}
          <Box
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              p: 1,
              maxHeight: 360,
              overflow: 'auto',
              bgcolor: '#fafafa',
            }}
          >
            <iframe
              title="preview-comprovante"
              srcDoc={previewHtml}
              style={{ width: '100%', minHeight: 320, border: 0 }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary">
            Dados oficiais da API. Documento não fiscal. Configuração do terminal: {terminalPrintModel ?? '—'}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => openReceiptPreview(receipt, layout)}>Abrir em nova janela</Button>
        <Button onClick={onClose} disabled={busy}>
          Fechar
        </Button>
        <Button variant="contained" onClick={() => void handlePrint()} disabled={busy}>
          {reprintMode ? 'Registrar e reimprimir' : 'Registrar e imprimir'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
