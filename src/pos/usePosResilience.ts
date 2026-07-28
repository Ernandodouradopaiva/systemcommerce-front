import { useCallback, useEffect, useRef, useState } from 'react';
import { posDraftStorage, type PosDraftSnapshot, type PosPendingCommand } from '@/pos/posDraftStorage';
import { posOperationsApi } from '@/pos/posOperationsApi';
import { posSalesApi } from '@/pos/posSalesApi';
import type { PosSale } from '@/pos/types';
import { ApiClientError } from '@/utils/errors';

export type PosConnectionState = {
  online: boolean;
  reconnecting: boolean;
  message: string | null;
};

function isNetworkError(error: unknown): boolean {
  if (error instanceof ApiClientError) {
    return error.status === 0 || error.status >= 502;
  }
  if (error instanceof TypeError) {
    return true;
  }
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code?: string }).code ?? '');
    return code === 'ERR_NETWORK' || code === 'ECONNABORTED';
  }
  return false;
}

function toVisualSnapshot(sale: PosSale, terminalId: string): PosDraftSnapshot {
  const previous = posDraftStorage.load();
  return {
    saleId: sale.id,
    version: sale.version,
    terminalId,
    cashSessionId: sale.cashSessionId,
    saleNumber: sale.saleNumber,
    updatedAt: new Date().toISOString(),
    items: sale.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName || i.description || 'Item',
      quantity: i.quantity,
      unitPriceDisplay: i.unitPrice,
      lineTotalDisplay: i.lineTotal,
    })),
    pendingCommands: previous?.saleId === sale.id ? previous.pendingCommands : [],
  };
}

/**
 * Detecção de instabilidade + reconciliação com a API.
 * Não implementa venda offline definitiva: bloqueia conclusão sem confirmação.
 */
export function usePosResilience(options: {
  terminalId: string | null;
  sale: PosSale | null;
  onReconciledSale: (sale: PosSale) => void;
  onMessage: (message: string, severity?: 'info' | 'warning' | 'success' | 'error') => void;
}) {
  const { terminalId, sale, onReconciledSale, onMessage } = options;
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [reconnecting, setReconnecting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const wasOffline = useRef(false);

  const persistSale = useCallback(
    (next: PosSale | null) => {
      if (!next || !terminalId) {
        if (!next) posDraftStorage.clear();
        return;
      }
      posDraftStorage.save(toVisualSnapshot(next, terminalId));
    },
    [terminalId],
  );

  useEffect(() => {
    persistSale(sale);
  }, [sale, persistSale]);

  const markOffline = useCallback(
    (reason?: string) => {
      setOnline(false);
      wasOffline.current = true;
      const msg =
        reason ??
        'Conexão instável. O rascunho visual foi preservado — não conclua venda/pagamento sem a API.';
      setBanner(msg);
      onMessage(msg, 'warning');
    },
    [onMessage],
  );

  const markOnline = useCallback(() => {
    setOnline(true);
  }, []);

  useEffect(() => {
    const on = () => {
      setOnline(true);
    };
    const off = () => {
      markOffline('Sem conexão com a rede. Operações críticas bloqueadas até restabelecer.');
    };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [markOffline]);

  const noteNetworkFailure = useCallback(
    (error: unknown) => {
      if (isNetworkError(error)) {
        markOffline();
        return true;
      }
      return false;
    },
    [markOffline],
  );

  const assertOnlineForCritical = useCallback(
    (actionLabel: string): boolean => {
      if (online && typeof navigator !== 'undefined' && navigator.onLine) {
        return true;
      }
      const msg = `Sem conexão — não é possível ${actionLabel} sem confirmação da API. Aguarde a reconexão e tente novamente.`;
      setBanner(msg);
      onMessage(msg, 'error');
      return false;
    },
    [online, onMessage],
  );

  const trackPending = useCallback((command: PosPendingCommand) => {
    posDraftStorage.upsertPending({ ...command, status: 'PENDING' });
  }, []);

  const confirmPending = useCallback((key: string) => {
    posDraftStorage.markPending(key, 'CONFIRMED');
  }, []);

  const failPending = useCallback((key: string) => {
    posDraftStorage.markPending(key, 'FAILED');
  }, []);

  const reconcile = useCallback(async () => {
    const draft = posDraftStorage.load();
    if (!draft?.saleId) {
      setBanner(null);
      return null;
    }
    setReconnecting(true);
    setBanner('Reconectando… consultando status oficial da venda na API.');
    try {
      for (const cmd of draft.pendingCommands.filter(
        (c) => c.status === 'PENDING' || c.status === 'UNKNOWN',
      )) {
        try {
          const lookup = await posOperationsApi.byIdempotencyKey(cmd.idempotencyKey);
          const data = lookup.data.data;
          if (data.found) {
            posDraftStorage.markPending(cmd.idempotencyKey, 'CONFIRMED');
          } else {
            posDraftStorage.markPending(cmd.idempotencyKey, 'UNKNOWN');
          }
        } catch {
          /* mantém UNKNOWN */
        }
      }

      const response = await posSalesApi.getById(draft.saleId);
      const official = response.data.data;
      onReconciledSale(official);
      posDraftStorage.save(toVisualSnapshot(official, draft.terminalId));
      markOnline();
      setBanner(
        'Conexão restabelecida. Interface reconciliada com o backend — valores e status oficiais da API.',
      );
      onMessage('Venda reconciliada com o servidor', 'success');
      wasOffline.current = false;
      return official;
    } catch (error) {
      if (isNetworkError(error)) {
        setBanner('Ainda sem conexão. Mantendo rascunho visual local (não oficial).');
        return null;
      }
      setBanner(
        'Não foi possível reconciliar automaticamente. Use recuperar venda ou tente novamente.',
      );
      onMessage(error instanceof Error ? error.message : 'Falha ao reconciliar', 'error');
      return null;
    } finally {
      setReconnecting(false);
    }
  }, [markOnline, onMessage, onReconciledSale]);

  useEffect(() => {
    if (online && wasOffline.current && !reconnecting) {
      void reconcile();
    }
  }, [online, reconnecting, reconcile]);

  return {
    online,
    reconnecting,
    banner,
    clearBanner: () => setBanner(null),
    assertOnlineForCritical,
    noteNetworkFailure,
    trackPending,
    confirmPending,
    failPending,
    reconcile,
    persistSale,
  };
}

