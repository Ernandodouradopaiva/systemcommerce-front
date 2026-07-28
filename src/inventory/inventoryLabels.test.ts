import { describe, expect, it } from 'vitest';
import { localInputToIso, movementTypeLabel } from '@/inventory/inventoryLabels';

describe('inventoryLabels', () => {
  it('traduz tipos de movimentação sem inventar regras', () => {
    expect(movementTypeLabel('ENTRY')).toBe('Entrada');
    expect(movementTypeLabel('SALE_CANCEL')).toBe('Cancelamento de venda');
    expect(movementTypeLabel('PURCHASE')).toBe('Compra');
    expect(movementTypeLabel('INTERNAL_CONSUMPTION')).toBe('Consumo interno');
  });

  it('converte período local para ISO da API', () => {
    const iso = localInputToIso('2026-01-15T10:30');
    expect(iso).toMatch(/^2026-01-15T/);
    expect(localInputToIso('')).toBeUndefined();
  });
});
