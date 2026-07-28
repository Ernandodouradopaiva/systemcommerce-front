import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { useEffect, useState } from 'react';

type CustomerBlockDialogProps = {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
};

export function CustomerBlockDialog({ open, loading, onCancel, onConfirm }: CustomerBlockDialogProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!open) {
      setReason('');
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel} fullWidth maxWidth="sm">
      <DialogTitle>Bloquear cliente</DialogTitle>
      <DialogContent>
        <DialogContentText mb={2}>
          Cliente bloqueado não gera novo pedido/venda. Orçamentos seguem a configuração "Permitir
          orçamento quando bloqueado" do cadastro.
        </DialogContentText>
        <TextField
          label="Motivo do bloqueio"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          multiline
          minRows={2}
          fullWidth
          required
          autoFocus
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button
          color="error"
          variant="contained"
          disabled={!reason.trim() || loading}
          onClick={() => onConfirm(reason.trim())}
        >
          Bloquear
        </Button>
      </DialogActions>
    </Dialog>
  );
}
