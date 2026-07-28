/** Gera chave de idempotência por ação crítica (retry de rede). */
export function createIdempotencyKey(prefix = 'pos'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function idempotencyHeaders(key?: string | null): Record<string, string> {
  if (!key) {
    return {};
  }
  return { 'Idempotency-Key': key };
}
