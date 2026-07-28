/** Snapshot técnico temporário do rascunho PDV — nunca fonte da verdade comercial. */
export type PosDraftVisualItem = {
  id: string;
  productId?: string;
  productName: string;
  quantity: number;
  /** Valores apenas para reexibir UI após queda; não tratar como oficiais. */
  unitPriceDisplay?: number;
  lineTotalDisplay?: number;
};

export type PosPendingCommandType =
  | 'ADD_ITEM'
  | 'UPDATE_QTY'
  | 'REMOVE_ITEM'
  | 'PAYMENT'
  | 'FINALIZE'
  | 'START_SALE';

export type PosPendingCommand = {
  idempotencyKey: string;
  type: PosPendingCommandType;
  createdAt: string;
  status: 'PENDING' | 'UNKNOWN' | 'CONFIRMED' | 'FAILED';
  /** Payload mínimo sem cartão/senha/token. */
  meta?: {
    productId?: string;
    barcode?: string;
    itemId?: string;
    quantity?: number;
    amount?: number;
    method?: string;
  };
};

export type PosDraftSnapshot = {
  saleId: string;
  version: number;
  terminalId: string;
  cashSessionId: string | null;
  saleNumber?: string | null;
  updatedAt: string;
  items: PosDraftVisualItem[];
  pendingCommands: PosPendingCommand[];
};

const STORAGE_KEY = 'systemcommerce.pos.draftSnapshot';

function canUseSessionStorage(): boolean {
  try {
    return typeof sessionStorage !== 'undefined';
  } catch {
    return false;
  }
}

/**
 * Persistência local permitida: saleId, versão, itens visuais, timestamps, comandos pendentes.
 * Proibido: senha, token, PAN/CVV, decisão final de pagamento, estoque oficial, totais concluídos.
 */
export const posDraftStorage = {
  load(): PosDraftSnapshot | null {
    if (!canUseSessionStorage()) return null;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PosDraftSnapshot;
      if (!parsed?.saleId || typeof parsed.version !== 'number') return null;
      return {
        ...parsed,
        items: parsed.items ?? [],
        pendingCommands: (parsed.pendingCommands ?? []).map((c) => ({
          ...c,
          // nunca rehydrate decisão financeira como concluída
          status: c.status === 'CONFIRMED' ? 'CONFIRMED' : c.status === 'FAILED' ? 'FAILED' : 'UNKNOWN',
        })),
      };
    } catch {
      return null;
    }
  },

  save(snapshot: PosDraftSnapshot): void {
    if (!canUseSessionStorage()) return;
    const safe: PosDraftSnapshot = {
      saleId: snapshot.saleId,
      version: snapshot.version,
      terminalId: snapshot.terminalId,
      cashSessionId: snapshot.cashSessionId,
      saleNumber: snapshot.saleNumber ?? null,
      updatedAt: snapshot.updatedAt || new Date().toISOString(),
      items: (snapshot.items ?? []).map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        unitPriceDisplay: i.unitPriceDisplay,
        lineTotalDisplay: i.lineTotalDisplay,
      })),
      pendingCommands: (snapshot.pendingCommands ?? []).map((c) => ({
        idempotencyKey: c.idempotencyKey,
        type: c.type,
        createdAt: c.createdAt,
        status: c.status,
        meta: c.meta
          ? {
              productId: c.meta.productId,
              barcode: c.meta.barcode,
              itemId: c.meta.itemId,
              quantity: c.meta.quantity,
              amount: c.meta.amount,
              method: c.meta.method,
            }
          : undefined,
      })),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  },

  clear(): void {
    if (!canUseSessionStorage()) return;
    sessionStorage.removeItem(STORAGE_KEY);
  },

  upsertPending(command: PosPendingCommand): void {
    const current = posDraftStorage.load();
    if (!current) return;
    const others = current.pendingCommands.filter((c) => c.idempotencyKey !== command.idempotencyKey);
    posDraftStorage.save({
      ...current,
      updatedAt: new Date().toISOString(),
      pendingCommands: [...others, command],
    });
  },

  markPending(key: string, status: PosPendingCommand['status']): void {
    const current = posDraftStorage.load();
    if (!current) return;
    posDraftStorage.save({
      ...current,
      updatedAt: new Date().toISOString(),
      pendingCommands: current.pendingCommands.map((c) =>
        c.idempotencyKey === key ? { ...c, status } : c,
      ),
    });
  },
};
