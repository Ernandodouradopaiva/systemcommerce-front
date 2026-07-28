/**
 * Lógica pura do leitor (wedge de teclado) — sem biblioteca externa.
 * A API continua sendo a fonte da verdade do produto.
 */

export type DuplicateGuardState = {
  lastCode: string | null;
  lastAt: number;
};

export function createDuplicateGuard(): DuplicateGuardState {
  return { lastCode: null, lastAt: 0 };
}

/** Retorna true se o código pode ser enviado; false se duplicado na janela. */
export function acceptScan(
  state: DuplicateGuardState,
  code: string,
  nowMs: number,
  guardMs: number,
): boolean {
  const normalized = code.trim();
  if (!normalized) {
    return false;
  }
  if (
    guardMs > 0 &&
    state.lastCode === normalized &&
    nowMs - state.lastAt < guardMs
  ) {
    return false;
  }
  state.lastCode = normalized;
  state.lastAt = nowMs;
  return true;
}

export function isFinishKey(eventKey: string, finishKey: string): boolean {
  const configured = finishKey.trim().toLowerCase();
  const key = eventKey.toLowerCase();
  if (configured === 'enter' || configured === 'return') {
    return key === 'enter';
  }
  if (configured === 'tab') {
    return key === 'tab';
  }
  return key === configured;
}

/**
 * Atualiza o instante da última tecla e indica se ainda está em “rajada” de leitor.
 * gap > interCharMs → nova digitação humana / novo scan.
 */
export function updateInterCharTiming(
  lastCharAt: number | null,
  nowMs: number,
  interCharMs: number,
): { lastCharAt: number; inBurst: boolean } {
  if (lastCharAt == null) {
    return { lastCharAt: nowMs, inBurst: true };
  }
  const gap = nowMs - lastCharAt;
  return { lastCharAt: nowMs, inBurst: gap <= interCharMs };
}

/** Buffer global para captura com foco perdido. */
export type ScannerBuffer = {
  value: string;
  lastCharAt: number | null;
};

export function createScannerBuffer(): ScannerBuffer {
  return { value: '', lastCharAt: null };
}

export function appendScannerChar(
  buffer: ScannerBuffer,
  char: string,
  nowMs: number,
  interCharMs: number,
): ScannerBuffer {
  const timing = updateInterCharTiming(buffer.lastCharAt, nowMs, interCharMs);
  if (!timing.inBurst && buffer.value.length > 0) {
    return { value: char, lastCharAt: nowMs };
  }
  return { value: buffer.value + char, lastCharAt: nowMs };
}

export function clearScannerBuffer(buffer: ScannerBuffer): void {
  buffer.value = '';
  buffer.lastCharAt = null;
}

export function isPrintableScanChar(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return false;
  }
  if (event.key.length !== 1) {
    return false;
  }
  return true;
}
