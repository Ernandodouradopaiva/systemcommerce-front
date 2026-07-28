export type PosShortcutAction =
  | 'findProduct'
  | 'identifyCustomer'
  | 'changeQuantity'
  | 'applyDiscount'
  | 'suspendSale'
  | 'resumeSale'
  | 'cashWithdrawal'
  | 'cashSupply'
  | 'receivePayment'
  | 'removeItem'
  | 'finalizeSale'
  | 'closeModal';

export type PosShortcutMap = Record<PosShortcutAction, string>;

export const DEFAULT_POS_SHORTCUTS: PosShortcutMap = {
  findProduct: 'F2',
  identifyCustomer: 'F3',
  changeQuantity: 'F4',
  applyDiscount: 'F5',
  suspendSale: 'F6',
  resumeSale: 'F7',
  cashWithdrawal: 'F8',
  cashSupply: 'F9',
  receivePayment: 'F10',
  removeItem: 'F11',
  finalizeSale: 'F12',
  closeModal: 'Escape',
};

const STORAGE_KEY = 'systemcommerce.pos.shortcuts';

export function loadPosShortcuts(): PosShortcutMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_POS_SHORTCUTS };
    }
    const parsed = JSON.parse(raw) as Partial<PosShortcutMap>;
    return { ...DEFAULT_POS_SHORTCUTS, ...parsed };
  } catch {
    return { ...DEFAULT_POS_SHORTCUTS };
  }
}

export function savePosShortcuts(map: PosShortcutMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

export function resetPosShortcuts(): PosShortcutMap {
  const defaults = { ...DEFAULT_POS_SHORTCUTS };
  savePosShortcuts(defaults);
  return defaults;
}

export function eventMatchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const normalized = shortcut.trim().toLowerCase();
  if (normalized === 'escape' || normalized === 'esc') {
    return event.key === 'Escape';
  }
  if (/^f([1-9]|1[0-2])$/.test(normalized)) {
    return event.key.toLowerCase() === normalized;
  }
  return event.key.toLowerCase() === normalized;
}

export const POS_SHORTCUT_LABELS: Record<PosShortcutAction, string> = {
  findProduct: 'Localizar produto',
  identifyCustomer: 'Identificar cliente',
  changeQuantity: 'Alterar quantidade',
  applyDiscount: 'Aplicar desconto',
  suspendSale: 'Suspender venda',
  resumeSale: 'Recuperar venda',
  cashWithdrawal: 'Sangria',
  cashSupply: 'Suprimento',
  receivePayment: 'Receber',
  removeItem: 'Cancelar item',
  finalizeSale: 'Finalizar',
  closeModal: 'Fechar modal',
};
