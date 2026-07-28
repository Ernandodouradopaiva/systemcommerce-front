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
import { useEffect, useState, type KeyboardEvent } from 'react';
import { productsApi } from '@/products/productsApi';
import type { Product } from '@/products/types';
import { formatMoney } from '@/utils/format';
import { useGlobalError } from '@/components/GlobalErrorProvider';

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (product: Product) => void;
};

/**
 * Pesquisa sob demanda na API — não cacheia catálogo como fonte definitiva.
 */
export function PosProductSearchDialog({ open, onClose, onSelect }: Props) {
  const { showError } = useGlobalError();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setProducts([]);
      setHighlight(0);
      return;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 1) {
      setProducts([]);
      setHighlight(0);
      return;
    }
    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        try {
          const response = await productsApi.list({ search: q, size: 20, status: 'ACTIVE' });
          const list = response.data.data ?? [];
          setProducts(list);
          setHighlight(0);
        } catch (error) {
          showError(error);
        } finally {
          setLoading(false);
        }
      })();
    }, 180);
    return () => window.clearTimeout(handle);
  }, [open, query, showError]);

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlight((h) => Math.min(products.length - 1, h + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (event.key === 'Enter' && products[highlight]) {
      event.preventDefault();
      onSelect(products[highlight]);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="pos-product-title">
      <DialogTitle id="pos-product-title">Localizar produto (F2)</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label="Busca (nome, SKU, código) — API em tempo real"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKeyDown}
          margin="dense"
          inputProps={{ 'data-testid': 'pos-product-search', 'aria-autocomplete': 'list' }}
          helperText="↑↓ navega · Enter confirma · preços/estoque oficiais da API"
        />
        {loading ? (
          <Stack alignItems="center" py={3}>
            <CircularProgress size={28} />
          </Stack>
        ) : (
          <List dense sx={{ maxHeight: 360, overflow: 'auto' }} role="listbox">
            {products.map((p, index) => (
              <ListItemButton
                key={p.id}
                selected={index === highlight}
                onClick={() => onSelect(p)}
                onMouseEnter={() => setHighlight(index)}
                role="option"
                aria-selected={index === highlight}
                data-testid={`pos-product-option-${p.id}`}
                sx={{ minHeight: 48 }}
              >
                <ListItemText
                  primary={`${p.sku} — ${p.name}`}
                  secondary={`Preço lista: ${formatMoney(p.salePrice)} · Estoque: ${p.currentStock ?? '—'}`}
                />
              </ListItemButton>
            ))}
            {!loading && query.trim() && products.length === 0 ? (
              <ListItemText
                primary="Nenhum produto na API"
                secondary="Ajuste a busca — o PDV não usa catálogo local definitivo"
                sx={{ px: 2, py: 1 }}
              />
            ) : null}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar (Esc)</Button>
      </DialogActions>
    </Dialog>
  );
}
