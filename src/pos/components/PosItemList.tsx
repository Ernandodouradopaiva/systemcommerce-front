import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { PosUiDensity } from '@/pos/posOperatorPrefs';
import type { PosSaleItem } from '@/pos/types';
import { formatMoney, formatQuantity } from '@/utils/format';

type PosItemListProps = {
  items: PosSaleItem[];
  selectedItemId: string | null;
  onSelect: (itemId: string) => void;
  /** Duplo clique / Enter → alteração rápida de quantidade. */
  onQuickQuantity?: (itemId: string) => void;
  density?: PosUiDensity;
};

export function PosItemList({
  items,
  selectedItemId,
  onSelect,
  onQuickQuantity,
  density = 'comfortable',
}: PosItemListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const touch = density === 'touch';
  const compact = density === 'compact';

  useEffect(() => {
    if (selectedItemId) {
      const el = containerRef.current?.querySelector(`[data-testid="pos-item-${selectedItemId}"]`);
      if (el && typeof (el as HTMLElement).scrollIntoView === 'function') {
        (el as HTMLElement).scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedItemId]);

  if (items.length === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper',
          p: 3,
        }}
        data-testid="pos-items-empty"
      >
        <Typography color="text.secondary" textAlign="center">
          Nenhum item. Leia um código de barras ou use F2 para localizar produto.
        </Typography>
      </Box>
    );
  }

  const moveSelection = (delta: number) => {
    const idx = items.findIndex((i) => i.id === selectedItemId);
    const next = Math.min(items.length - 1, Math.max(0, (idx < 0 ? 0 : idx) + delta));
    onSelect(items[next].id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === 'Enter' && selectedItemId && onQuickQuantity) {
      event.preventDefault();
      onQuickQuantity(selectedItemId);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onSelect(items[0].id);
    } else if (event.key === 'End') {
      event.preventDefault();
      onSelect(items[items.length - 1].id);
    }
  };

  return (
    <TableContainer
      ref={containerRef}
      tabIndex={0}
      role="listbox"
      aria-label="Itens da venda — use setas para selecionar"
      data-testid="pos-item-list"
      onKeyDown={onKeyDown}
      sx={{
        flex: 1,
        bgcolor: 'background.paper',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'auto',
        outline: 'none',
        '&:focus-visible': { boxShadow: (t) => `inset 0 0 0 2px ${t.palette.primary.main}` },
        WebkitOverflowScrolling: 'touch',
        touchAction: 'manipulation',
      }}
    >
      <Table stickyHeader size={compact ? 'small' : 'medium'} aria-label="Itens da venda">
        <TableHead>
          <TableRow>
            <TableCell width={48}>#</TableCell>
            <TableCell>Código</TableCell>
            <TableCell>Descrição</TableCell>
            <TableCell align="right">Qtd</TableCell>
            <TableCell align="right">Preço</TableCell>
            <TableCell align="right">Desc.</TableCell>
            <TableCell align="right">Total</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item, index) => {
            const selected = item.id === selectedItemId;
            return (
              <TableRow
                key={item.id}
                hover
                selected={selected}
                onClick={() => onSelect(item.id)}
                onDoubleClick={() => onQuickQuantity?.(item.id)}
                role="option"
                aria-selected={selected}
                sx={{
                  cursor: 'pointer',
                  '& td': {
                    fontSize: touch ? '1.15rem' : compact ? '0.9rem' : '1.05rem',
                    py: touch ? 1.75 : compact ? 0.75 : 1.25,
                  },
                  ...(selected
                    ? {
                        bgcolor: 'primary.main',
                        '& td': { color: 'primary.contrastText', fontWeight: 600 },
                        '&:hover': { bgcolor: 'primary.dark' },
                      }
                    : {}),
                }}
                data-testid={`pos-item-${item.id}`}
              >
                <TableCell>{index + 1}</TableCell>
                <TableCell>{item.productBarcode || item.productSku}</TableCell>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{formatQuantity(item.quantity)}</TableCell>
                <TableCell align="right">{formatMoney(item.unitPrice)}</TableCell>
                <TableCell align="right">{formatMoney(item.discountAmount)}</TableCell>
                <TableCell align="right">{formatMoney(item.lineTotal)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
