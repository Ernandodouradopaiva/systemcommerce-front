import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { removeStoreScopedQueries } from '@/storeContext/invalidateStoreCache';
import { storeAccessApi } from '@/storeContext/storeAccessApi';
import { onStoreContextInvalidated } from '@/storeContext/storeContextEvents';
import {
  storeContextStorage,
  storeHeaderRef,
} from '@/storeContext/storeContextStorage';
import type { AccessibleStore, StoreViewMode } from '@/storeContext/types';

type StoreContextValue = {
  stores: AccessibleStore[];
  currentStore: AccessibleStore | null;
  currentStoreId: string | null;
  currentOrganizationId: string | null;
  defaultStoreId: string | null;
  viewMode: StoreViewMode;
  isConsolidated: boolean;
  loading: boolean;
  error: string | null;
  needsSelection: boolean;
  canUseConsolidated: boolean;
  switchStore: (storeId: string, opts?: { force?: boolean }) => Promise<void>;
  setConsolidatedView: (enabled: boolean) => void;
  refreshStores: () => Promise<void>;
  dirtyFormGuard: () => boolean;
  setDirtyForm: (dirty: boolean) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function mapStore(raw: AccessibleStore): AccessibleStore {
  return {
    storeId: String(raw.storeId),
    storeCode: raw.storeCode,
    storeName: raw.storeName,
    defaultStore: Boolean(raw.defaultStore),
    organizationId: raw.organizationId ? String(raw.organizationId) : null,
    active: raw.active !== false,
    allowsSales: raw.allowsSales !== false,
    allowsPos: raw.allowsPos !== false,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, hasAnyPermission } = useAuth();
  const queryClient = useQueryClient();
  const [stores, setStores] = useState<AccessibleStore[]>([]);
  const [currentStoreId, setCurrentStoreId] = useState<string | null>(
    () => storeContextStorage.getStoreId(),
  );
  const [viewMode, setViewMode] = useState<StoreViewMode>(() => storeContextStorage.getViewMode());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formDirty, setFormDirty] = useState(false);

  const canUseConsolidated = hasAnyPermission([
    'STORE_CONSOLIDATED_READ',
    'GLOBAL_STORE_ACCESS',
    'REPORT_MULTI_STORE_READ',
    'REPORT_GLOBAL_READ',
    'DASHBOARD_GLOBAL_READ',
  ]);

  const refreshStores = useCallback(async () => {
    if (!isAuthenticated) {
      setStores([]);
      storeHeaderRef.current = null;
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await storeAccessApi.listAccessible();
      const list = (res.data.data ?? []).map(mapStore).filter((s) => s.active);
      setStores(list);

      const defaultId = list.find((s) => s.defaultStore)?.storeId ?? null;
      const stored = storeContextStorage.getStoreId();
      const validStored = stored && list.some((s) => s.storeId === stored) ? stored : null;

      let nextId = validStored ?? defaultId;
      if (nextId && !list.some((s) => s.storeId === nextId)) {
        nextId = null;
      }

      if (nextId) {
        setCurrentStoreId(nextId);
        storeContextStorage.setStoreId(nextId);
        storeHeaderRef.current = nextId;
        try {
          await storeAccessApi.switchContext(nextId);
        } catch {
          /* backend ainda valida no request com header */
        }
      } else {
        setCurrentStoreId(null);
        storeContextStorage.setStoreId(null);
        storeHeaderRef.current = null;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Falha ao carregar lojas acessíveis';
      setError(msg);
      setStores([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshStores();
  }, [refreshStores, user?.id]);

  useEffect(() => {
    return onStoreContextInvalidated(() => {
      setCurrentStoreId(null);
      setViewMode('STORE');
      storeHeaderRef.current = null;
      removeStoreScopedQueries(queryClient);
      void refreshStores();
    });
  }, [queryClient, refreshStores]);

  useEffect(() => {
    storeHeaderRef.current =
      viewMode === 'CONSOLIDATED' ? null : currentStoreId;
  }, [currentStoreId, viewMode]);

  const switchStore = useCallback(
    async (storeId: string, opts?: { force?: boolean }) => {
      if (!opts?.force && formDirty) {
        const ok = window.confirm(
          'Há alterações não salvas. Trocar de loja descartará o formulário atual. Continuar?',
        );
        if (!ok) {
          return;
        }
        setFormDirty(false);
      }

      const target = stores.find((s) => s.storeId === storeId);
      if (!target) {
        throw new Error('Loja não autorizada ou indisponível');
      }
      if (!target.active) {
        throw new Error('Loja inativa');
      }

      await storeAccessApi.switchContext(storeId);
      removeStoreScopedQueries(queryClient);
      setCurrentStoreId(storeId);
      storeContextStorage.setStoreId(storeId);
      storeHeaderRef.current = storeId;
      setViewMode('STORE');
      storeContextStorage.setViewMode('STORE');
    },
    [formDirty, stores, queryClient],
  );

  const setConsolidatedView = useCallback(
    (enabled: boolean) => {
      if (enabled && !canUseConsolidated) {
        return;
      }
      if (enabled && formDirty) {
        const ok = window.confirm(
          'Há alterações não salvas. Entrar na visão consolidada? Continuar?',
        );
        if (!ok) {
          return;
        }
        setFormDirty(false);
      }
      const mode: StoreViewMode = enabled ? 'CONSOLIDATED' : 'STORE';
      setViewMode(mode);
      storeContextStorage.setViewMode(mode);
      storeHeaderRef.current = enabled ? null : currentStoreId;
      removeStoreScopedQueries(queryClient);
    },
    [canUseConsolidated, formDirty, currentStoreId, queryClient],
  );

  const currentStore = useMemo(
    () => stores.find((s) => s.storeId === currentStoreId) ?? null,
    [stores, currentStoreId],
  );

  const defaultStoreId = useMemo(
    () => stores.find((s) => s.defaultStore)?.storeId ?? null,
    [stores],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      stores,
      currentStore,
      currentStoreId,
      currentOrganizationId: currentStore?.organizationId ?? null,
      defaultStoreId,
      viewMode,
      isConsolidated: viewMode === 'CONSOLIDATED',
      loading,
      error,
      needsSelection: isAuthenticated && !loading && !currentStoreId && viewMode === 'STORE',
      canUseConsolidated,
      switchStore,
      setConsolidatedView,
      refreshStores,
      dirtyFormGuard: () => formDirty,
      setDirtyForm: setFormDirty,
    }),
    [
      stores,
      currentStore,
      currentStoreId,
      defaultStoreId,
      viewMode,
      loading,
      error,
      isAuthenticated,
      canUseConsolidated,
      switchStore,
      setConsolidatedView,
      refreshStores,
      formDirty,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useCurrentStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useCurrentStore deve ser usado dentro de StoreProvider');
  }
  return ctx;
}

/** Hook seguro para componentes fora do provider (ex.: testes). */
export function useCurrentStoreOptional(): StoreContextValue | null {
  return useContext(StoreContext);
}
