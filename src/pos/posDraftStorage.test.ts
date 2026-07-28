import { describe, expect, it, beforeEach, vi } from 'vitest';
import { posDraftStorage } from '@/pos/posDraftStorage';

describe('posDraftStorage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('persists only allowed draft fields', () => {
    posDraftStorage.save({
      saleId: 'sale-1',
      version: 3,
      terminalId: 'term-1',
      cashSessionId: 'sess-1',
      saleNumber: 'V-1',
      updatedAt: '2026-01-01T00:00:00Z',
      items: [
        {
          id: 'item-1',
          productId: 'p1',
          productName: 'Produto',
          quantity: 2,
          unitPriceDisplay: 10,
          lineTotalDisplay: 20,
        },
      ],
      pendingCommands: [
        {
          idempotencyKey: 'pay-1',
          type: 'PAYMENT',
          createdAt: '2026-01-01T00:00:01Z',
          status: 'PENDING',
          meta: { amount: 20, method: 'CASH' },
        },
      ],
    });

    const loaded = posDraftStorage.load();
    expect(loaded?.saleId).toBe('sale-1');
    expect(loaded?.version).toBe(3);
    expect(loaded?.items).toHaveLength(1);
    expect(loaded?.pendingCommands[0]?.idempotencyKey).toBe('pay-1');
    expect(JSON.stringify(loaded)).not.toMatch(/password|token|cvv|pan/i);
  });

  it('marks pending commands and clears', () => {
    posDraftStorage.save({
      saleId: 's',
      version: 1,
      terminalId: 't',
      cashSessionId: null,
      updatedAt: new Date().toISOString(),
      items: [],
      pendingCommands: [
        {
          idempotencyKey: 'k1',
          type: 'FINALIZE',
          createdAt: new Date().toISOString(),
          status: 'PENDING',
        },
      ],
    });
    posDraftStorage.markPending('k1', 'CONFIRMED');
    expect(posDraftStorage.load()?.pendingCommands[0]?.status).toBe('CONFIRMED');
    posDraftStorage.clear();
    expect(posDraftStorage.load()).toBeNull();
  });

  it('rehydrates non-confirmed commands as UNKNOWN', () => {
    sessionStorage.setItem(
      'systemcommerce.pos.draftSnapshot',
      JSON.stringify({
        saleId: 's',
        version: 1,
        terminalId: 't',
        cashSessionId: null,
        updatedAt: new Date().toISOString(),
        items: [],
        pendingCommands: [
          {
            idempotencyKey: 'k2',
            type: 'PAYMENT',
            createdAt: new Date().toISOString(),
            status: 'PENDING',
          },
        ],
      }),
    );
    expect(posDraftStorage.load()?.pendingCommands[0]?.status).toBe('UNKNOWN');
  });
});

describe('posOperationsApi contract', () => {
  it('exports lookup helper', async () => {
    vi.resetModules();
    const mod = await import('@/pos/posOperationsApi');
    expect(typeof mod.posOperationsApi.byIdempotencyKey).toBe('function');
  });
});
