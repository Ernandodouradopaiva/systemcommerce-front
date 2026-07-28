const TERMINAL_KEY = 'systemcommerce.pos.terminalId';
const FULLSCREEN_HINT_KEY = 'systemcommerce.pos.fullscreenHintSeen';

/** Persistência técnica de UI — nunca totais ou saldo. */
export const posTerminalStorage = {
  getTerminalId(): string | null {
    try {
      return localStorage.getItem(TERMINAL_KEY);
    } catch {
      return null;
    }
  },

  setTerminalId(terminalId: string): void {
    try {
      localStorage.setItem(TERMINAL_KEY, terminalId);
    } catch {
      /* ignore quota */
    }
  },

  clearTerminalId(): void {
    try {
      localStorage.removeItem(TERMINAL_KEY);
    } catch {
      /* ignore */
    }
  },

  wasFullscreenHintSeen(): boolean {
    try {
      return localStorage.getItem(FULLSCREEN_HINT_KEY) === '1';
    } catch {
      return false;
    }
  },

  markFullscreenHintSeen(): void {
    try {
      localStorage.setItem(FULLSCREEN_HINT_KEY, '1');
    } catch {
      /* ignore */
    }
  },
};
