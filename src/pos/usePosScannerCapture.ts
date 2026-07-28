import { useEffect, useRef } from 'react';
import {
  acceptScan,
  appendScannerChar,
  clearScannerBuffer,
  createDuplicateGuard,
  createScannerBuffer,
  isFinishKey,
  isPrintableScanChar,
} from '@/pos/posBarcodeGuard';
import type { PosOperatorPrefs } from '@/pos/posOperatorPrefs';
import { playPosSound } from '@/pos/posSounds';

type Options = {
  enabled: boolean;
  prefs: PosOperatorPrefs;
  /** Quando true, o campo de barcode já está recebendo as teclas. */
  barcodeFocused: boolean;
  onScan: (code: string) => void;
  onDuplicate?: () => void;
};

/**
 * Captura leitura de wedge com foco perdido (fora de inputs/dialogs).
 * Não mantém catálogo — só encaminha o código para o handler que chama a API.
 */
export function usePosScannerCapture({
  enabled,
  prefs,
  barcodeFocused,
  onScan,
  onDuplicate,
}: Options) {
  const bufferRef = useRef(createScannerBuffer());
  const guardRef = useRef(createDuplicateGuard());
  const onScanRef = useRef(onScan);
  const onDuplicateRef = useRef(onDuplicate);
  onScanRef.current = onScan;
  onDuplicateRef.current = onDuplicate;

  useEffect(() => {
    if (!enabled || !prefs.globalScannerCapture) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (barcodeFocused) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);
      if (isEditable) {
        return;
      }

      if (isFinishKey(event.key, prefs.finishKey)) {
        const code = bufferRef.current.value.trim();
        clearScannerBuffer(bufferRef.current);
        if (!code) {
          return;
        }
        event.preventDefault();
        const now = performance.now();
        if (!acceptScan(guardRef.current, code, now, prefs.duplicateGuardMs)) {
          playPosSound('duplicate', prefs.soundEnabled, prefs.soundVolume);
          onDuplicateRef.current?.();
          return;
        }
        onScanRef.current(code);
        return;
      }

      if (!isPrintableScanChar(event)) {
        return;
      }

      event.preventDefault();
      const next = appendScannerChar(
        bufferRef.current,
        event.key,
        performance.now(),
        prefs.interCharMs,
      );
      bufferRef.current = next;
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    enabled,
    barcodeFocused,
    prefs.globalScannerCapture,
    prefs.finishKey,
    prefs.interCharMs,
    prefs.duplicateGuardMs,
    prefs.soundEnabled,
    prefs.soundVolume,
  ]);
}
