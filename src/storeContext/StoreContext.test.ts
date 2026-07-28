import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import {
  invalidateStoreScopedQueries,
  removeStoreScopedQueries,
} from '@/storeContext/invalidateStoreCache';
import { storeContextStorage, storeHeaderRef } from '@/storeContext/storeContextStorage';
import {
  emitStoreContextInvalidated,
  onStoreContextInvalidated,
  STORE_CONTEXT_ERROR_CODES,
} from '@/storeContext/storeContextEvents';

describe('invalidateStoreCache', () => {
  it('remove queries operacionais ao trocar de loja', () => {
    const client = new QueryClient();
    client.setQueryData(['inventory', 'store-a', {}], { data: [] });
    client.setQueryData(['sales', 'store-a', {}], { data: [] });
    client.setQueryData(['auth', 'me'], { id: 'u1' });

    removeStoreScopedQueries(client);

    expect(client.getQueryData(['inventory', 'store-a', {}])).toBeUndefined();
    expect(client.getQueryData(['sales', 'store-a', {}])).toBeUndefined();
    expect(client.getQueryData(['auth', 'me'])).toEqual({ id: 'u1' });
  });

  it('invalidate marca queries como stale', async () => {
    const client = new QueryClient();
    client.setQueryData(['dashboard', 'summary', {}], { ok: true });
    invalidateStoreScopedQueries(client);
    const state = client.getQueryState(['dashboard', 'summary', {}]);
    expect(state?.isInvalidated).toBe(true);
  });
});

describe('storeContextStorage', () => {
  it('persiste e limpa loja da sessão', () => {
    storeContextStorage.clear();
    storeContextStorage.setStoreId('store-1');
    storeContextStorage.setViewMode('STORE');
    expect(storeContextStorage.getStoreId()).toBe('store-1');
    expect(storeContextStorage.getViewMode()).toBe('STORE');
    storeContextStorage.setViewMode('CONSOLIDATED');
    expect(storeContextStorage.getViewMode()).toBe('CONSOLIDATED');
    storeContextStorage.clear();
    expect(storeContextStorage.getStoreId()).toBeNull();
    expect(storeContextStorage.getViewMode()).toBe('STORE');
  });

  it('header ref é mutável para o interceptor', () => {
    storeHeaderRef.current = 'abc';
    expect(storeHeaderRef.current).toBe('abc');
    storeHeaderRef.current = null;
    expect(storeHeaderRef.current).toBeNull();
  });
});

describe('storeContextEvents', () => {
  it('notifica listeners de acesso expirado / loja inativa', () => {
    const spy = vi.fn();
    const off = onStoreContextInvalidated(spy);
    emitStoreContextInvalidated('STORE_INACTIVE');
    expect(spy).toHaveBeenCalledWith('STORE_INACTIVE');
    off();
    emitStoreContextInvalidated('STORE_ACCESS_DENIED');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('reconhece códigos de erro de contexto', () => {
    expect(STORE_CONTEXT_ERROR_CODES.has('STORE_ACCESS_DENIED')).toBe(true);
    expect(STORE_CONTEXT_ERROR_CODES.has('STORE_INACTIVE')).toBe(true);
    expect(STORE_CONTEXT_ERROR_CODES.has('INTERNAL_ERROR')).toBe(false);
  });
});
