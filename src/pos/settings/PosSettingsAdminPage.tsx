import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { posTerminalsApi } from '@/pos/posTerminalsApi';
import type { PosTerminal } from '@/pos/types';
import {
  posSettingsApi,
  type PosEffectiveSettingItem,
  type PosSettingHistory,
  type PosSettingScope,
} from '@/pos/settings/posSettingsApi';
import { PERMISSIONS } from '@/types/permissions';

/**
 * Administração de configurações do PDV.
 * Exibe a configuração efetiva resolvida pela API (terminal > loja > global).
 */
export function PosSettingsAdminPage() {
  const { showError, showMessage } = useGlobalError();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [scope, setScope] = useState<PosSettingScope>('GLOBAL');
  const [storeId, setStoreId] = useState('');
  const [terminalId, setTerminalId] = useState('');
  const [effective, setEffective] = useState<PosEffectiveSettingItem[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [reason, setReason] = useState('');
  const [history, setHistory] = useState<PosSettingHistory[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');

  const stores = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of terminals) {
      if (t.storeId) {
        map.set(t.storeId, t.storeName || t.storeCode || t.storeId);
      }
    }
    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [terminals]);

  const loadTerminals = useCallback(async () => {
    try {
      const response = await posTerminalsApi.listAvailable();
      setTerminals(response.data.data ?? []);
    } catch (error) {
      showError(error);
    }
  }, [showError]);

  const loadEffective = useCallback(async () => {
    setLoading(true);
    try {
      const response = await posSettingsApi.effective({
        storeId: storeId || undefined,
        terminalId: terminalId || undefined,
      });
      const items = response.data.data?.settings ?? [];
      setEffective(items);
      const next: Record<string, string> = {};
      for (const item of items) {
        next[item.settingKey] = item.value;
      }
      setEdits(next);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [storeId, terminalId, showError]);

  const loadHistory = useCallback(async () => {
    try {
      const response = await posSettingsApi.history({
        storeId: storeId || undefined,
        terminalId: terminalId || undefined,
        size: 50,
      });
      setHistory(response.data.data ?? []);
    } catch (error) {
      showError(error);
    }
  }, [storeId, terminalId, showError]);

  useEffect(() => {
    void loadTerminals();
  }, [loadTerminals]);

  useEffect(() => {
    void loadEffective();
    if (tab === 1) {
      void loadHistory();
    }
  }, [loadEffective, loadHistory, tab]);

  const categories = useMemo(
    () => [...new Set(effective.map((e) => e.category))].sort(),
    [effective],
  );

  const visible = useMemo(
    () =>
      categoryFilter
        ? effective.filter((e) => e.category === categoryFilter)
        : effective,
    [effective, categoryFilter],
  );

  const save = async (item: PosEffectiveSettingItem) => {
    const value = edits[item.settingKey];
    if (value == null) return;
    setSavingKey(item.settingKey);
    try {
      const validation = await posSettingsApi.validate({
        settingKey: item.settingKey,
        scope,
        storeId: scope === 'STORE' || scope === 'TERMINAL' ? storeId || null : null,
        terminalId: scope === 'TERMINAL' ? terminalId || null : null,
        value,
      });
      if (!validation.data.data?.valid) {
        showMessage(
          validation.data.data?.errors?.join('; ') || 'Valor inválido',
          'warning',
        );
        return;
      }
      if (scope === 'STORE' && !storeId) {
        showMessage('Selecione a loja para gravar override de loja', 'warning');
        return;
      }
      if (scope === 'TERMINAL' && !terminalId) {
        showMessage('Selecione o terminal para gravar override de terminal', 'warning');
        return;
      }
      await posSettingsApi.upsert({
        settingKey: item.settingKey,
        scope,
        storeId: scope === 'GLOBAL' ? null : storeId || null,
        terminalId: scope === 'TERMINAL' ? terminalId || null : null,
        value: validation.data.data.normalizedValue ?? value,
        reason: reason.trim() || undefined,
      });
      showMessage('Configuração salva', 'success');
      await loadEffective();
      if (tab === 1) await loadHistory();
    } catch (error) {
      showError(error);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <Paper sx={{ p: 3 }} data-testid="pos-settings-admin">
      <Stack spacing={2}>
        <Typography variant="h4">Configurações do PDV</Typography>
        <Typography color="text.secondary">
          A configuração efetiva é calculada pela API com prioridade terminal → loja → global.
          O frontend apenas exibe e envia valores; a validação oficial é no backend.
        </Typography>

        <Alert severity="info">
          Escopo de gravação: <strong>{scope}</strong>. A tabela abaixo mostra os valores efetivos
          para o contexto selecionado (loja/terminal).
        </Alert>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Gravar em</InputLabel>
            <Select
              label="Gravar em"
              value={scope}
              onChange={(e) => setScope(e.target.value as PosSettingScope)}
            >
              <MenuItem value="GLOBAL">Global</MenuItem>
              <MenuItem value="STORE">Loja</MenuItem>
              <MenuItem value="TERMINAL">Terminal</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Loja (contexto)</InputLabel>
            <Select
              label="Loja (contexto)"
              value={storeId}
              onChange={(e) => {
                setStoreId(e.target.value);
                setTerminalId('');
              }}
            >
              <MenuItem value="">—</MenuItem>
              {stores.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Terminal (contexto)</InputLabel>
            <Select
              label="Terminal (contexto)"
              value={terminalId}
              onChange={(e) => {
                const id = e.target.value;
                setTerminalId(id);
                const term = terminals.find((t) => t.id === id);
                if (term?.storeId) setStoreId(term.storeId);
              }}
            >
              <MenuItem value="">—</MenuItem>
              {terminals
                .filter((t) => !storeId || t.storeId === storeId)
                .map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.code} {t.storeName ? `(${t.storeName})` : ''}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Motivo da alteração"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            sx={{ flex: 1 }}
          />
          <Button variant="outlined" onClick={() => void loadEffective()} disabled={loading}>
            Atualizar
          </Button>
        </Stack>

        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Configuração efetiva" />
          <Tab label="Histórico" />
        </Tabs>

        {tab === 0 ? (
          <Box>
            <Stack direction="row" spacing={1} mb={2} alignItems="center">
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Categoria</InputLabel>
                <Select
                  label="Categoria"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <MenuItem value="">Todas</MenuItem>
                  {categories.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {loading ? <CircularProgress size={22} /> : null}
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Chave</TableCell>
                  <TableCell>Label</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Origem</TableCell>
                  <TableCell>Valor efetivo</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map((item) => (
                  <TableRow key={item.settingKey}>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {item.settingKey}
                      </Typography>
                      {item.critical ? (
                        <Chip size="small" color="warning" label="Crítica" sx={{ mt: 0.5 }} />
                      ) : null}
                    </TableCell>
                    <TableCell>{item.label}</TableCell>
                    <TableCell>{item.valueType}</TableCell>
                    <TableCell>
                      <Chip size="small" label={item.resolvedFrom} />
                    </TableCell>
                    <TableCell>
                      {item.valueType === 'BOOLEAN' ? (
                        <Select
                          size="small"
                          value={edits[item.settingKey] ?? item.value}
                          onChange={(e) =>
                            setEdits((prev) => ({ ...prev, [item.settingKey]: e.target.value }))
                          }
                          sx={{ minWidth: 100 }}
                        >
                          <MenuItem value="true">Sim</MenuItem>
                          <MenuItem value="false">Não</MenuItem>
                        </Select>
                      ) : (
                        <TextField
                          size="small"
                          fullWidth
                          multiline={item.valueType === 'JSON' || item.valueType === 'STRING'}
                          minRows={item.valueType === 'JSON' ? 2 : 1}
                          value={edits[item.settingKey] ?? item.value}
                          onChange={(e) =>
                            setEdits((prev) => ({ ...prev, [item.settingKey]: e.target.value }))
                          }
                        />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <CanAccess permission={PERMISSIONS.POS_SETTINGS_MANAGE}>
                        <Button
                          size="small"
                          variant="contained"
                          disabled={Boolean(savingKey)}
                          onClick={() => void save(item)}
                        >
                          {savingKey === item.settingKey ? '…' : 'Salvar'}
                        </Button>
                      </CanAccess>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Quando</TableCell>
                <TableCell>Chave</TableCell>
                <TableCell>Escopo</TableCell>
                <TableCell>De</TableCell>
                <TableCell>Para</TableCell>
                <TableCell>Quem</TableCell>
                <TableCell>Motivo</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography color="text.secondary">Nenhuma alteração registrada.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>{new Date(h.changedAt).toLocaleString('pt-BR')}</TableCell>
                    <TableCell>{h.settingKey}</TableCell>
                    <TableCell>{h.scope}</TableCell>
                    <TableCell sx={{ maxWidth: 160, wordBreak: 'break-all' }}>
                      {h.oldValue ?? '—'}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 160, wordBreak: 'break-all' }}>
                      {h.newValue ?? '—'}
                    </TableCell>
                    <TableCell>{h.changedByName ?? '—'}</TableCell>
                    <TableCell>{h.reason ?? '—'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Stack>
    </Paper>
  );
}
