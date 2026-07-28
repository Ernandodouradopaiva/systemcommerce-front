import type { PosShortcutMap } from '@/pos/posShortcuts';
import { PosSettingsDialog } from '@/pos/components/PosSettingsDialog';
import { loadPosOperatorPrefs } from '@/pos/posOperatorPrefs';

type Props = {
  open: boolean;
  shortcuts: PosShortcutMap;
  onClose: () => void;
  onChange: (map: PosShortcutMap) => void;
};

/**
 * Compat: abre configurações completas (atalhos + leitor + interface).
 * @deprecated Use PosSettingsDialog diretamente.
 */
export function PosShortcutsDialog({ open, shortcuts, onClose, onChange }: Props) {
  return (
    <PosSettingsDialog
      open={open}
      shortcuts={shortcuts}
      prefs={loadPosOperatorPrefs()}
      onClose={onClose}
      onChangeShortcuts={onChange}
      onChangePrefs={() => undefined}
    />
  );
}
