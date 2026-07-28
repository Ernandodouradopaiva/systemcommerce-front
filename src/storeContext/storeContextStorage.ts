const KEY = 'sc.currentStoreId';
const VIEW_KEY = 'sc.storeViewMode';

export const storeContextStorage = {
  getStoreId(): string | null {
    try {
      return sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  setStoreId(storeId: string | null): void {
    try {
      if (storeId) {
        sessionStorage.setItem(KEY, storeId);
      } else {
        sessionStorage.removeItem(KEY);
      }
    } catch {
      /* ignore */
    }
  },
  getViewMode(): 'STORE' | 'CONSOLIDATED' {
    try {
      const v = sessionStorage.getItem(VIEW_KEY);
      return v === 'CONSOLIDATED' ? 'CONSOLIDATED' : 'STORE';
    } catch {
      return 'STORE';
    }
  },
  setViewMode(mode: 'STORE' | 'CONSOLIDATED'): void {
    try {
      sessionStorage.setItem(VIEW_KEY, mode);
    } catch {
      /* ignore */
    }
  },
  clear(): void {
    try {
      sessionStorage.removeItem(KEY);
      sessionStorage.removeItem(VIEW_KEY);
    } catch {
      /* ignore */
    }
  },
};

/** Ref mutável lida pelo interceptor HTTP (sem React). */
export const storeHeaderRef = {
  current: null as string | null,
};
