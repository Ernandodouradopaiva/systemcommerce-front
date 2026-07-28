export type PosUiDensity = 'compact' | 'comfortable' | 'touch';

export type PosOperatorPrefs = {
  /** Tempo máximo (ms) entre caracteres para considerar rajada de leitor. */
  interCharMs: number;
  /** Tecla que finaliza a leitura (padrão Enter). */
  finishKey: string;
  /** Bloqueia o mesmo código por N ms após envio. */
  duplicateGuardMs: number;
  /** Feedback sonoro ligado/desligado. */
  soundEnabled: boolean;
  /** Volume 0–1. */
  soundVolume: number;
  /** Densidade visual / touch. */
  density: PosUiDensity;
  /** Preferir tela cheia ao abrir o PDV. */
  preferFullscreen: boolean;
  /** Recapturar foco do campo de leitura quando perdido. */
  autoRefocus: boolean;
  /** Capturar digitação rápida do leitor mesmo com foco perdido (fora de dialogs). */
  globalScannerCapture: boolean;
};

export const DEFAULT_POS_OPERATOR_PREFS: PosOperatorPrefs = {
  interCharMs: 45,
  finishKey: 'Enter',
  duplicateGuardMs: 700,
  soundEnabled: true,
  soundVolume: 0.35,
  density: 'comfortable',
  preferFullscreen: false,
  autoRefocus: true,
  globalScannerCapture: true,
};

const STORAGE_KEY = 'systemcommerce.pos.operatorPrefs';

export function loadPosOperatorPrefs(): PosOperatorPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_POS_OPERATOR_PREFS };
    }
    const parsed = JSON.parse(raw) as Partial<PosOperatorPrefs>;
    return {
      ...DEFAULT_POS_OPERATOR_PREFS,
      ...parsed,
      interCharMs: clampNumber(parsed.interCharMs, 15, 200, DEFAULT_POS_OPERATOR_PREFS.interCharMs),
      duplicateGuardMs: clampNumber(
        parsed.duplicateGuardMs,
        0,
        5000,
        DEFAULT_POS_OPERATOR_PREFS.duplicateGuardMs,
      ),
      soundVolume: clampNumber(parsed.soundVolume, 0, 1, DEFAULT_POS_OPERATOR_PREFS.soundVolume),
      finishKey: String(parsed.finishKey || DEFAULT_POS_OPERATOR_PREFS.finishKey),
      density: normalizeDensity(parsed.density),
    };
  } catch {
    return { ...DEFAULT_POS_OPERATOR_PREFS };
  }
}

export function savePosOperatorPrefs(prefs: PosOperatorPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
}

export function resetPosOperatorPrefs(): PosOperatorPrefs {
  const defaults = { ...DEFAULT_POS_OPERATOR_PREFS };
  savePosOperatorPrefs(defaults);
  return defaults;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeDensity(value: unknown): PosUiDensity {
  if (value === 'compact' || value === 'touch' || value === 'comfortable') {
    return value;
  }
  return 'comfortable';
}

export const POS_DENSITY_LABELS: Record<PosUiDensity, string> = {
  compact: 'Compacta',
  comfortable: 'Confortável',
  touch: 'Touch (alvos grandes)',
};
