import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_POS_SHORTCUTS,
  eventMatchesShortcut,
  loadPosShortcuts,
  type PosShortcutAction,
  type PosShortcutMap,
} from '@/pos/posShortcuts';

type Handlers = Partial<Record<PosShortcutAction, () => void>>;

/**
 * Atalhos configuráveis. Não executam regra comercial — só disparam handlers da UI
 * que por sua vez chamam a API.
 */
export function usePosShortcuts(handlers: Handlers, enabled = true) {
  const [shortcuts, setShortcuts] = useState<PosShortcutMap>(() => loadPosShortcuts());
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'textarea' ||
        (tag === 'input' &&
          (target as HTMLInputElement).type !== 'checkbox' &&
          (target as HTMLInputElement).type !== 'radio' &&
          (target as HTMLInputElement).type !== 'button');

      for (const [action, shortcut] of Object.entries(shortcuts) as [PosShortcutAction, string][]) {
        if (!eventMatchesShortcut(event, shortcut)) {
          continue;
        }
        // Escape sempre; F-keys mesmo em input; letras só fora de digitação
        const isFunctionOrEsc =
          shortcut.toLowerCase().startsWith('f') || shortcut.toLowerCase() === 'escape';
        if (isTyping && !isFunctionOrEsc && action !== 'closeModal') {
          continue;
        }
        const handler = handlersRef.current[action];
        if (!handler) {
          continue;
        }
        event.preventDefault();
        event.stopPropagation();
        handler();
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, shortcuts]);

  const reload = useCallback(() => {
    setShortcuts(loadPosShortcuts());
  }, []);

  return { shortcuts, setShortcuts, reload, defaults: DEFAULT_POS_SHORTCUTS };
}
