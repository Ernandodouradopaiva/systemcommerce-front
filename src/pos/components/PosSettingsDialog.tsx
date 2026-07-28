import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import {
  POS_SHORTCUT_LABELS,
  savePosShortcuts,
  resetPosShortcuts,
  type PosShortcutAction,
  type PosShortcutMap,
} from '@/pos/posShortcuts';
import {
  DEFAULT_POS_OPERATOR_PREFS,
  POS_DENSITY_LABELS,
  resetPosOperatorPrefs,
  savePosOperatorPrefs,
  type PosOperatorPrefs,
  type PosUiDensity,
} from '@/pos/posOperatorPrefs';
import { playPosSound } from '@/pos/posSounds';

type Props = {
  open: boolean;
  shortcuts: PosShortcutMap;
  prefs: PosOperatorPrefs;
  onClose: () => void;
  onChangeShortcuts: (map: PosShortcutMap) => void;
  onChangePrefs: (prefs: PosOperatorPrefs) => void;
};

const ACTIONS = Object.keys(POS_SHORTCUT_LABELS) as PosShortcutAction[];
const DENSITIES = Object.keys(POS_DENSITY_LABELS) as PosUiDensity[];

/**
 * Configuração de atalhos, leitor e interface — só UX local; regra comercial na API.
 */
export function PosSettingsDialog({
  open,
  shortcuts,
  prefs,
  onClose,
  onChangeShortcuts,
  onChangePrefs,
}: Props) {
  const [tab, setTab] = useState(0);
  const [draftShortcuts, setDraftShortcuts] = useState(shortcuts);
  const [draftPrefs, setDraftPrefs] = useState(prefs);

  const handleOpen = () => {
    setDraftShortcuts(shortcuts);
    setDraftPrefs(prefs);
    setTab(0);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      TransitionProps={{ onEnter: handleOpen }}
      aria-labelledby="pos-settings-title"
    >
      <DialogTitle id="pos-settings-title">Configurações do PDV</DialogTitle>
      <DialogContent>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }} variant="fullWidth">
          <Tab label="Atalhos" data-testid="pos-settings-tab-shortcuts" />
          <Tab label="Leitor" data-testid="pos-settings-tab-scanner" />
          <Tab label="Interface" data-testid="pos-settings-tab-ui" />
        </Tabs>

        {tab === 0 ? (
          <Stack spacing={1.5}>
            <Typography variant="body2" color="text.secondary">
              Os atalhos apenas disparam a interface. Validação comercial permanece na API.
            </Typography>
            {ACTIONS.map((action) => (
              <TextField
                key={action}
                label={POS_SHORTCUT_LABELS[action]}
                value={draftShortcuts[action]}
                onChange={(e) =>
                  setDraftShortcuts((prev) => ({ ...prev, [action]: e.target.value }))
                }
                size="small"
                fullWidth
                inputProps={{ 'aria-label': `Atalho ${POS_SHORTCUT_LABELS[action]}` }}
              />
            ))}
          </Stack>
        ) : null}

        {tab === 1 ? (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Leitores USB que simulam teclado: captura contínua, Enter (ou tecla configurada) e
              anti-duplicata. Sem biblioteca específica.
            </Typography>
            <TextField
              type="number"
              label="Tempo máx. entre caracteres (ms)"
              value={draftPrefs.interCharMs}
              onChange={(e) =>
                setDraftPrefs((p) => ({ ...p, interCharMs: Number(e.target.value) || 45 }))
              }
              helperText="Rajadas do leitor costumam ficar abaixo de 50 ms"
              size="small"
              fullWidth
              inputProps={{ min: 15, max: 200, 'data-testid': 'pos-pref-interchar' }}
            />
            <TextField
              label="Tecla de finalização"
              value={draftPrefs.finishKey}
              onChange={(e) => setDraftPrefs((p) => ({ ...p, finishKey: e.target.value || 'Enter' }))}
              size="small"
              fullWidth
              inputProps={{ 'data-testid': 'pos-pref-finish-key' }}
            />
            <TextField
              type="number"
              label="Proteção anti-duplicata (ms)"
              value={draftPrefs.duplicateGuardMs}
              onChange={(e) =>
                setDraftPrefs((p) => ({
                  ...p,
                  duplicateGuardMs: Number(e.target.value) || 0,
                }))
              }
              size="small"
              fullWidth
              inputProps={{ min: 0, max: 5000, 'data-testid': 'pos-pref-duplicate' }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={draftPrefs.soundEnabled}
                  onChange={(e) =>
                    setDraftPrefs((p) => ({ ...p, soundEnabled: e.target.checked }))
                  }
                  inputProps={{ 'aria-label': 'Sons do PDV' }}
                />
              }
              label="Feedback sonoro"
            />
            <TextField
              type="number"
              label="Volume (0–1)"
              value={draftPrefs.soundVolume}
              onChange={(e) =>
                setDraftPrefs((p) => ({ ...p, soundVolume: Number(e.target.value) }))
              }
              disabled={!draftPrefs.soundEnabled}
              size="small"
              fullWidth
              inputProps={{ min: 0, max: 1, step: 0.05 }}
            />
            <Button
              variant="outlined"
              onClick={() =>
                playPosSound('success', draftPrefs.soundEnabled, draftPrefs.soundVolume)
              }
              disabled={!draftPrefs.soundEnabled}
            >
              Testar som
            </Button>
            <Divider />
            <FormControlLabel
              control={
                <Switch
                  checked={draftPrefs.globalScannerCapture}
                  onChange={(e) =>
                    setDraftPrefs((p) => ({ ...p, globalScannerCapture: e.target.checked }))
                  }
                />
              }
              label="Capturar leitor com foco perdido"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={draftPrefs.autoRefocus}
                  onChange={(e) =>
                    setDraftPrefs((p) => ({ ...p, autoRefocus: e.target.checked }))
                  }
                />
              }
              label="Recuperar foco automaticamente"
            />
          </Stack>
        ) : null}

        {tab === 2 ? (
          <Stack spacing={2}>
            <TextField
              select
              label="Densidade da interface"
              value={draftPrefs.density}
              onChange={(e) =>
                setDraftPrefs((p) => ({ ...p, density: e.target.value as PosUiDensity }))
              }
              size="small"
              fullWidth
              inputProps={{ 'data-testid': 'pos-pref-density' }}
            >
              {DENSITIES.map((d) => (
                <MenuItem key={d} value={d}>
                  {POS_DENSITY_LABELS[d]}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={draftPrefs.preferFullscreen}
                  onChange={(e) =>
                    setDraftPrefs((p) => ({ ...p, preferFullscreen: e.target.checked }))
                  }
                />
              }
              label="Preferir modo tela cheia ao abrir"
            />
            <Typography variant="caption" color="text.secondary">
              Touch: botões e linhas maiores. Compacta: mais itens na tela.
            </Typography>
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => {
            const s = resetPosShortcuts();
            const p = resetPosOperatorPrefs();
            setDraftShortcuts(s);
            setDraftPrefs(p);
            onChangeShortcuts(s);
            onChangePrefs(p);
          }}
        >
          Restaurar padrão
        </Button>
        <Button onClick={onClose}>Fechar</Button>
        <Button
          variant="contained"
          data-testid="pos-settings-save"
          onClick={() => {
            savePosShortcuts(draftShortcuts);
            const nextPrefs = { ...DEFAULT_POS_OPERATOR_PREFS, ...draftPrefs };
            savePosOperatorPrefs(nextPrefs);
            onChangeShortcuts(draftShortcuts);
            onChangePrefs(nextPrefs);
            onClose();
          }}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
