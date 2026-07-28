import { describe, expect, it } from 'vitest';
import {
  DEFAULT_POS_SHORTCUTS,
  eventMatchesShortcut,
  loadPosShortcuts,
  savePosShortcuts,
  resetPosShortcuts,
} from '@/pos/posShortcuts';

describe('posShortcuts', () => {
  it('carrega defaults quando storage vazio', () => {
    localStorage.clear();
    expect(loadPosShortcuts()).toEqual(DEFAULT_POS_SHORTCUTS);
  });

  it('persiste e restaura atalhos customizados', () => {
    localStorage.clear();
    const custom = { ...DEFAULT_POS_SHORTCUTS, findProduct: 'F1' };
    savePosShortcuts(custom);
    expect(loadPosShortcuts().findProduct).toBe('F1');
    expect(resetPosShortcuts().findProduct).toBe('F2');
  });

  it('reconhece teclas F e Escape', () => {
    expect(
      eventMatchesShortcut(new KeyboardEvent('keydown', { key: 'F10' }), 'F10'),
    ).toBe(true);
    expect(
      eventMatchesShortcut(new KeyboardEvent('keydown', { key: 'Escape' }), 'Escape'),
    ).toBe(true);
    expect(
      eventMatchesShortcut(new KeyboardEvent('keydown', { key: 'F2' }), 'F3'),
    ).toBe(false);
  });
});
