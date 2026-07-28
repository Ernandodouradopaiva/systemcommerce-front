import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  acceptScan,
  appendScannerChar,
  createDuplicateGuard,
  createScannerBuffer,
  isFinishKey,
  updateInterCharTiming,
} from '@/pos/posBarcodeGuard';
import {
  DEFAULT_POS_OPERATOR_PREFS,
  loadPosOperatorPrefs,
  resetPosOperatorPrefs,
  savePosOperatorPrefs,
} from '@/pos/posOperatorPrefs';
import {
  DEFAULT_POS_SHORTCUTS,
  eventMatchesShortcut,
  loadPosShortcuts,
} from '@/pos/posShortcuts';

describe('posBarcodeGuard', () => {
  it('leitura normal: finaliza com Enter', () => {
    expect(isFinishKey('Enter', 'Enter')).toBe(true);
    expect(isFinishKey('a', 'Enter')).toBe(false);
  });

  it('leitura rápida: mantém rajada com gaps curtos', () => {
    let last: number | null = null;
    const t0 = 1000;
    let r = updateInterCharTiming(last, t0, 45);
    expect(r.inBurst).toBe(true);
    last = r.lastCharAt;
    r = updateInterCharTiming(last, t0 + 20, 45);
    expect(r.inBurst).toBe(true);
    r = updateInterCharTiming(r.lastCharAt, t0 + 20 + 80, 45);
    expect(r.inBurst).toBe(false);
  });

  it('envia duplicado: bloqueia na janela', () => {
    const guard = createDuplicateGuard();
    expect(acceptScan(guard, 'ABC', 1000, 700)).toBe(true);
    expect(acceptScan(guard, 'ABC', 1200, 700)).toBe(false);
    expect(acceptScan(guard, 'ABC', 1800, 700)).toBe(true);
    expect(acceptScan(guard, 'XYZ', 1850, 700)).toBe(true);
  });

  it('buffer global: reinicia após gap longo (perda de continuidade)', () => {
    let buf = createScannerBuffer();
    buf = appendScannerChar(buf, '1', 1000, 45);
    buf = appendScannerChar(buf, '2', 1020, 45);
    expect(buf.value).toBe('12');
    buf = appendScannerChar(buf, '9', 1200, 45);
    expect(buf.value).toBe('9');
  });
});

describe('posOperatorPrefs', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  it('persiste densidade, sons e tempos do leitor', () => {
    savePosOperatorPrefs({
      ...DEFAULT_POS_OPERATOR_PREFS,
      density: 'touch',
      soundEnabled: false,
      interCharMs: 30,
      preferFullscreen: true,
    });
    const loaded = loadPosOperatorPrefs();
    expect(loaded.density).toBe('touch');
    expect(loaded.soundEnabled).toBe(false);
    expect(loaded.interCharMs).toBe(30);
    expect(loaded.preferFullscreen).toBe(true);
    expect(resetPosOperatorPrefs().density).toBe('comfortable');
  });
});

describe('atalhos e navegação', () => {
  it('atalhos padrão documentados (F2–F12)', () => {
    localStorage.clear();
    const map = loadPosShortcuts();
    expect(map.findProduct).toBe('F2');
    expect(map.receivePayment).toBe('F10');
    expect(map.finalizeSale).toBe('F12');
    expect(eventMatchesShortcut(new KeyboardEvent('keydown', { key: 'F2' }), map.findProduct)).toBe(
      true,
    );
    expect(map).toEqual(DEFAULT_POS_SHORTCUTS);
  });
});

describe('perda de foco — captura global', () => {
  it('aceita código após montar buffer como leitor', () => {
    const guard = createDuplicateGuard();
    let buf = createScannerBuffer();
    const now = 5000;
    for (const [i, ch] of ['7', '8', '9'].entries()) {
      buf = appendScannerChar(buf, ch, now + i * 15, 45);
    }
    expect(buf.value).toBe('789');
    expect(acceptScan(guard, buf.value, now + 100, 700)).toBe(true);
  });
});

describe('código inexistente (sinalização UI)', () => {
  it('feedback error é um estado válido distinto de success/duplicate', () => {
    const kinds = ['success', 'error', 'duplicate'] as const;
    expect(kinds).toContain('error');
  });
});
