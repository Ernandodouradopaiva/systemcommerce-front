import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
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
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useBlocker, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  accessGroupsApi,
  type AccessChangeHistory,
  type AccessGroup,
  type CatalogModule,
  type GroupPermission,
  type GroupUserAssignment,
} from '@/accessGroups/accessGroupsApi';
import {
  GroupPermissionMatrix,
  PermissionDiffSummary,
} from '@/administration/GroupPermissionMatrix';
import {
  buildSelections,
  summarizeChanges,
} from '@/administration/groupPermissionMatrixUtils';
import { PERMISSIONS } from '@/types/permissions';
import { isAxiosError } from 'axios';

const TAB_KEYS = ['dados', 'permissoes', 'usuarios', 'escopos', 'historico'] as const;
type TabKey = (typeof TAB_KEYS)[number];

function tabIndex(key: string | null): number {
  const idx = TAB_KEYS.indexOf((key as TabKey) ?? 'permissoes');
  return idx >= 0 ? idx : 1;
}

export function AdminGroupDetailPage() {
  const { groupId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { showError, showMessage } = useGlobalError();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [group, setGroup] = useState<AccessGroup | null>(null);
  const [catalog, setCatalog] = useState<CatalogModule[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [baseline, setBaseline] = useState<Set<string>>(new Set());
  const [scopesByPermission, setScopesByPermission] = useState<Map<string, string>>(new Map());
  const [users, setUsers] = useState<GroupUserAssignment[]>([]);
  const [history, setHistory] = useState<AccessChangeHistory[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [criticalOpen, setCriticalOpen] = useState(false);
  const [criticalAck, setCriticalAck] = useState(false);
  const [reason, setReason] = useState('');
  const [versionConflict, setVersionConflict] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [groupType, setGroupType] = useState('CUSTOM');
  const [defaultScope, setDefaultScope] = useState('ORGANIZATION');
  const [defaultGroup, setDefaultGroup] = useState(false);

  const tab = tabIndex(
    searchParams.get('tab') ?? (location.pathname.endsWith('/permissoes') ? 'permissoes' : 'dados'),
  );

  const dirtyGeneral = useMemo(() => {
    if (!group) return false;
    return (
      name.trim() !== group.name ||
      (description.trim() || '') !== (group.description ?? '') ||
      groupType !== group.groupType ||
      defaultScope !== group.defaultScope ||
      defaultGroup !== group.defaultGroup
    );
  }, [group, name, description, groupType, defaultScope, defaultGroup]);

  const permSummary = useMemo(
    () => summarizeChanges(buildSelections(catalog, selected, baseline)),
    [catalog, selected, baseline],
  );
  const dirtyPerms = permSummary.dirtyCount > 0;
  const dirty = dirtyGeneral || dirtyPerms;

  const criticalAdded = useMemo(() => {
    const byId = new Map(
      catalog.flatMap((m) => m.resources.flatMap((r) => r.actions)).map((a) => [a.permissionId, a]),
    );
    return permSummary.added
      .map((a) => byId.get(a.permissionId))
      .filter((a) => a && ((a.riskLevel ?? '').toUpperCase() === 'CRITICAL' || a.sensitive));
  }, [catalog, permSummary.added]);

  const criticalRemoved = useMemo(() => {
    const byId = new Map(
      catalog.flatMap((m) => m.resources.flatMap((r) => r.actions)).map((a) => [a.permissionId, a]),
    );
    return permSummary.removed
      .map((a) => byId.get(a.permissionId))
      .filter((a) => a && ((a.riskLevel ?? '').toUpperCase() === 'CRITICAL' || a.sensitive));
  }, [catalog, permSummary.removed]);

  const load = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    setVersionConflict(false);
    try {
      const [groupRes, catRes, permRes, usersRes, histRes] = await Promise.all([
        accessGroupsApi.get(groupId),
        accessGroupsApi.catalog(),
        accessGroupsApi.permissions(groupId),
        accessGroupsApi.users(groupId),
        accessGroupsApi.history(groupId),
      ]);
      const g = groupRes.data.data;
      const perms: GroupPermission[] = permRes.data.data ?? [];
      const ids = new Set(perms.map((p) => p.permissionId));
      const scopes = new Map(perms.map((p) => [p.permissionId, p.scope || 'ORGANIZATION']));
      setGroup(g);
      setName(g.name);
      setDescription(g.description ?? '');
      setGroupType(g.groupType);
      setDefaultScope(g.defaultScope);
      setDefaultGroup(g.defaultGroup);
      setCatalog(catRes.data.data.modules ?? []);
      setSelected(new Set(ids));
      setBaseline(new Set(ids));
      setScopesByPermission(scopes);
      setUsers(usersRes.data.data ?? []);
      setHistory(histRes.data.data ?? []);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }, [groupId, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const blocker = useBlocker(dirty);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    const ok = window.confirm('Há alterações não salvas. Deseja sair sem salvar?');
    if (ok) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  const setTab = (index: number) => {
    const key = TAB_KEYS[index] ?? 'dados';
    if (key === 'permissoes') {
      navigate(`/administracao/grupos/${groupId}/permissoes`, { replace: true });
      return;
    }
    if (location.pathname.endsWith('/permissoes')) {
      navigate(`/administracao/grupos/${groupId}?tab=${key}`, { replace: true });
      return;
    }
    setSearchParams({ tab: key }, { replace: true });
  };

  const openSaveFlow = () => {
    if (!dirtyPerms && dirtyGeneral) {
      void saveGeneralOnly();
      return;
    }
    setCriticalAck(false);
    setReason('');
    if (criticalAdded.length > 0 || criticalRemoved.length > 0) {
      setCriticalOpen(true);
    } else {
      setConfirmOpen(true);
    }
  };

  const saveGeneralOnly = async () => {
    if (!group) return;
    setSaving(true);
    try {
      const updated = await accessGroupsApi.update(group.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        groupType,
        defaultScope,
        defaultGroup,
        version: group.version,
      });
      setGroup(updated.data.data);
      showMessage('Dados do grupo atualizados', 'success');
    } catch (err) {
      handleSaveError(err);
    } finally {
      setSaving(false);
    }
  };

  const saveAll = async () => {
    if (!group) return;
    if (dirtyPerms && !reason.trim()) {
      showMessage('Informe a justificativa das alterações de permissão', 'warning');
      return;
    }
    setSaving(true);
    try {
      let current = group;
      if (dirtyGeneral) {
        const updated = await accessGroupsApi.update(current.id, {
          name: name.trim(),
          description: description.trim() || undefined,
          groupType,
          defaultScope,
          defaultGroup,
          version: current.version,
        });
        current = updated.data.data;
        setGroup(current);
      }
      if (dirtyPerms) {
        const result = await accessGroupsApi.replacePermissions(current.id, {
          permissionIds: [...selected],
          expectedVersion: current.version,
          reason: reason.trim(),
          scope: defaultScope || 'ORGANIZATION',
        });
        const data = result.data.data;
        setGroup((g) => (g ? { ...g, version: data.version, permissionCount: data.totalPermissions } : g));
        setBaseline(new Set(selected));
        showMessage(
          `Permissões salvas (+${data.addedPermissions.length} / −${data.removedPermissions.length})`,
          'success',
        );
        const hist = await accessGroupsApi.history(current.id);
        setHistory(hist.data.data ?? []);
      } else {
        showMessage('Grupo atualizado', 'success');
      }
      setConfirmOpen(false);
      setCriticalOpen(false);
      setVersionConflict(false);
    } catch (err) {
      handleSaveError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveError = (err: unknown) => {
    if (isAxiosError(err) && err.response?.status === 409) {
      setVersionConflict(true);
      setConfirmOpen(false);
      showMessage(
        'As permissões deste grupo foram alteradas por outro usuário. Recarregue os dados antes de salvar novamente.',
        'error',
      );
      return;
    }
    showError(err);
  };

  if (loading || !group) return <PageLoader />;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ md: 'center' }}
        gap={2}
        mb={2}
      >
        <Stack spacing={0.5}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h5">{group.name}</Typography>
            <Chip size="small" label={group.code} />
            <Chip
              size="small"
              label={group.active ? 'Ativo' : 'Inativo'}
              color={group.active ? 'success' : 'default'}
            />
          </Stack>
          <Typography color="text.secondary">{group.description || 'Sem descrição'}</Typography>
          <Typography variant="body2" color="text.secondary">
            Usuários: {group.userCount ?? users.length} · Permissões: {selected.size} · Versão: {group.version} ·
            Última alteração:{' '}
            {group.updatedAt ? new Date(group.updatedAt).toLocaleString('pt-BR') : '—'}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button
            startIcon={<ArrowBackIcon />}
            component={RouterLink}
            to="/administracao/grupos"
            onClick={(e) => {
              if (dirty && !window.confirm('Há alterações não salvas. Deseja voltar?')) {
                e.preventDefault();
              }
            }}
          >
            Voltar
          </Button>
          <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_UPDATE, PERMISSIONS.ACCESS_GROUP_PERMISSION_MANAGE]}>
            <Button variant="contained" disabled={!dirty || saving || !group.active} onClick={openSaveFlow}>
              {saving ? 'Salvando…' : 'Salvar'}
            </Button>
          </CanAccess>
        </Stack>
      </Stack>

      {versionConflict && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              Recarregar
            </Button>
          }
        >
          As permissões deste grupo foram alteradas por outro usuário. Recarregue os dados antes de salvar novamente.
        </Alert>
      )}

      {!group.active && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Grupo inativo — permissões não podem ser alteradas até reativá-lo.
        </Alert>
      )}

      {dirty && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Alterações pendentes na tela. Salve ou restaure antes de sair.
        </Alert>
      )}

      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          <Tab label="Dados gerais" />
          <Tab label="Permissões" />
          <Tab label="Usuários" />
          <Tab label="Escopos" />
          <Tab label="Histórico" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Paper sx={{ p: 2 }}>
          <Stack spacing={2} maxWidth={640}>
            <TextField label="Código" value={group.code} disabled fullWidth />
            <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} fullWidth required />
            <TextField
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
            <TextField
              select
              label="Tipo"
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              fullWidth
            >
              {['SYSTEM', 'CUSTOM', 'OPERATIONAL', 'ADMINISTRATIVE', 'CONTINGENCY'].map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Escopo padrão"
              value={defaultScope}
              onChange={(e) => setDefaultScope(e.target.value)}
              fullWidth
            >
              {['GLOBAL_SYSTEM', 'ORGANIZATION', 'STORE_GROUP', 'STORE', 'TEAM_RECORDS', 'OWN_RECORDS'].map(
                (s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ),
              )}
            </TextField>
            <TextField
              select
              label="Grupo padrão"
              value={defaultGroup ? 'yes' : 'no'}
              onChange={(e) => setDefaultGroup(e.target.value === 'yes')}
              fullWidth
            >
              <MenuItem value="no">Não</MenuItem>
              <MenuItem value="yes">Sim</MenuItem>
            </TextField>
            <Stack direction="row" spacing={1}>
              <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_DISABLE]}>
                <Button
                  variant="outlined"
                  onClick={() =>
                    void (group.active
                      ? accessGroupsApi.deactivate(group.id)
                      : accessGroupsApi.activate(group.id)
                    )
                      .then((r) => {
                        setGroup(r.data.data);
                        showMessage(group.active ? 'Grupo inativado' : 'Grupo ativado', 'success');
                      })
                      .catch(showError)
                  }
                >
                  {group.active ? 'Inativar grupo' : 'Ativar grupo'}
                </Button>
              </CanAccess>
            </Stack>
          </Stack>
        </Paper>
      )}

      {tab === 1 && (
        <GroupPermissionMatrix
          catalog={catalog}
          selected={selected}
          baseline={baseline}
          scopesByPermission={scopesByPermission}
          readOnly={!group.active}
          onChangeSelected={setSelected}
          onChangeScope={(permissionId, scope) =>
            setScopesByPermission((prev) => {
              const next = new Map(prev);
              next.set(permissionId, scope);
              return next;
            })
          }
        />
      )}

      {tab === 2 && (
        <Paper>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Usuário</TableCell>
                <TableCell>Principal</TableCell>
                <TableCell>Loja</TableCell>
                <TableCell>Vigência</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Alert severity="info">Nenhum usuário vinculado. Gerencie vínculos em Administração → Usuários.</Alert>
                  </TableCell>
                </TableRow>
              )}
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>{u.userId ?? '—'}</TableCell>
                  <TableCell>{u.primaryGroup ? 'Sim' : 'Não'}</TableCell>
                  <TableCell>{u.storeId ?? 'Global/org'}</TableCell>
                  <TableCell>
                    {new Date(u.validFrom).toLocaleDateString('pt-BR')}
                    {u.validTo ? ` → ${new Date(u.validTo).toLocaleDateString('pt-BR')}` : ''}
                  </TableCell>
                  <TableCell>{u.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 3 && (
        <Paper sx={{ p: 2 }}>
          <Alert severity="info" sx={{ mb: 2 }}>
            O escopo padrão do grupo define a amplitude inicial das concessões. Escopos por permissão podem ser
            ajustados na aba Permissões. Escopos de loja/equipe também dependem dos vínculos do usuário.
          </Alert>
          <Typography>
            Escopo padrão: <strong>{defaultScope}</strong>
          </Typography>
          <Typography sx={{ mt: 1 }}>
            Permissões com escopo STORE / STORE_GROUP exigem lojas autorizadas no vínculo do usuário ou na
            atribuição — a API rejeita combinações mais amplas do que o administrador pode conceder.
          </Typography>
        </Paper>
      )}

      {tab === 4 && (
        <Paper>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Data</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Ator</TableCell>
                <TableCell>Detalhes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4}>Sem histórico registrado.</TableCell>
                </TableRow>
              )}
              {history.map((h) => (
                <TableRow key={h.id}>
                  <TableCell>{new Date(h.occurredAt).toLocaleString('pt-BR')}</TableCell>
                  <TableCell>{h.changeType}</TableCell>
                  <TableCell>{h.actorUserId ?? '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {h.details || '—'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={criticalOpen} onClose={() => !saving && setCriticalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Confirmação de permissões críticas</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Esta operação inclui ou remove permissões classificadas como críticas.
          </Alert>
          {[...criticalAdded, ...criticalRemoved].map((a) =>
            a ? (
              <Typography key={a.permissionId} sx={{ mb: 1 }}>
                {a.name}
                {a.description ? ` — ${a.description}` : ''}
              </Typography>
            ) : null,
          )}
          <TextField
            select
            fullWidth
            label="Confirmação reforçada"
            value={criticalAck ? 'yes' : ''}
            onChange={(e) => setCriticalAck(e.target.value === 'yes')}
            sx={{ mt: 2 }}
          >
            <MenuItem value="">Selecione</MenuItem>
            <MenuItem value="yes">Confirmo a concessão/remoção crítica</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCriticalOpen(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={!criticalAck}
            onClick={() => {
              setCriticalOpen(false);
              setConfirmOpen(true);
            }}
          >
            Continuar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmOpen} onClose={() => !saving && setConfirmOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Confirmar salvamento</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Grupo: <strong>{group.name}</strong> ({group.code})
          </Typography>
          <PermissionDiffSummary catalog={catalog} selected={selected} baseline={baseline} />
          {(criticalAdded.length > 0 || criticalRemoved.length > 0) && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Críticas incluídas: {criticalAdded.length} · Críticas removidas: {criticalRemoved.length}
            </Alert>
          )}
          <TextField
            label="Justificativa"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            fullWidth
            required={dirtyPerms}
            multiline
            minRows={2}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={saving}>
            Cancelar
          </Button>
          <Button variant="contained" disabled={saving || (dirtyPerms && !reason.trim())} onClick={() => void saveAll()}>
            {saving ? 'Salvando…' : 'Confirmar e salvar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
