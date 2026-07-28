type SessionListener = (reason?: string) => void;

const listeners = new Set<SessionListener>();

export function onSessionInvalidated(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitSessionInvalidated(reason = 'TOKEN_EXPIRED'): void {
  listeners.forEach((listener) => listener(reason));
}
