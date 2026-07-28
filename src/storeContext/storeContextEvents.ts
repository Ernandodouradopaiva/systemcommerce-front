type StoreContextListener = (reason: string) => void;

const listeners = new Set<StoreContextListener>();

export function onStoreContextInvalidated(listener: StoreContextListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Acesso expirado, loja inativa ou contexto inválido — limpar preferência e forçar nova seleção. */
export function emitStoreContextInvalidated(reason: string): void {
  listeners.forEach((listener) => listener(reason));
}

export const STORE_CONTEXT_ERROR_CODES = new Set([
  'STORE_ACCESS_DENIED',
  'STORE_CONTEXT_INVALID',
  'STORE_CONTEXT_REQUIRED',
  'STORE_INACTIVE',
]);
