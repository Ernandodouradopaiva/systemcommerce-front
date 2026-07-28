import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  CircularProgress,
  Stack,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { customersApi } from '@/customers/customersApi';
import type { Customer } from '@/customers/types';
import { useGlobalError } from '@/components/GlobalErrorProvider';

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (customer: Customer) => void;
  onClear?: () => void;
};

export function PosCustomerDialog({ open, onClose, onSelect, onClear }: Props) {
  const { showError } = useGlobalError();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setCustomers([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 1) {
      setCustomers([]);
      return;
    }
    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        try {
          const response = await customersApi.list({ search: q, size: 20, status: 'ACTIVE' });
          setCustomers(response.data.data ?? []);
        } catch (error) {
          showError(error);
        } finally {
          setLoading(false);
        }
      })();
    }, 250);
    return () => window.clearTimeout(handle);
  }, [open, query, showError]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="pos-customer-title">
      <DialogTitle id="pos-customer-title">Identificar cliente (F3)</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label="Nome ou documento"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          margin="dense"
        />
        {loading ? (
          <Stack alignItems="center" py={3}>
            <CircularProgress size={28} />
          </Stack>
        ) : (
          <List dense sx={{ maxHeight: 360, overflow: 'auto' }}>
            {customers.map((c) => (
              <ListItemButton key={c.id} onClick={() => onSelect(c)}>
                <ListItemText primary={c.name} secondary={c.document} />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        {onClear ? (
          <Button color="warning" onClick={onClear}>
            Remover cliente
          </Button>
        ) : null}
        <Button onClick={onClose}>Fechar (Esc)</Button>
      </DialogActions>
    </Dialog>
  );
}
