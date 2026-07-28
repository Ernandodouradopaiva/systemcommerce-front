import SearchIcon from '@mui/icons-material/Search';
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
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  accessGroupsApi,
  effectiveAccessApi,
  userGroupsApi,
  type AccessGroup,
  type EffectivePermission,
} from '@/accessGroups/accessGroupsApi';
import type { User, UserUpdatePayload } from '@/users/types';
import { userStatusColor, userStatusLabel } from '@/users/types';
import {
  useActivateUserMutation,
  useBlockUserMutation,
  useCreateUserMutation,
  useDeactivateUserMutation,
  useRolesQuery,
  useUnblockUserMutation,
  useUpdateUserMutation,
  useUsersQuery,
} from '@/users/useUsers';
import { PERMISSIONS } from '@/types/permissions';

const SENSITIVE = ['CANCEL', 'DELETE', 'AUTHORIZE', 'PAY', 'TRANSMIT'];

export function AdminUsersPage() {
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const [selected, setSelected] = useState<User | null>(null);
  const [tab, setTab] = useState(0);
  const [groups, setGroups] = useState<
    {
      id: string;
      groupId: string;
      groupCode: string;
      groupName: string;
      storeId?: string | null;
      validFrom: string;
      validTo?: string | null;
      status: string;
      primaryGroup: boolean;
    }[]
  >([]);
  const [effective, setEffective] = useState<EffectivePermission[]>([]);
  const [permFilter, setPermFilter] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [allGroups, setAllGroups] = useState<AccessGroup[]>([]);
  const [addGroupId, setAddGroupId] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [simRemovedGroup, setSimRemovedGroup] = useState('');

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: applied }),
    [page, rowsPerPage, applied],
  );
  const query = useUsersQuery(params);
  const rolesQuery = useRolesQuery(createOpen);
  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();
  const activateMutation = useActivateUserMutation();
  const deactivateMutation = useDeactivateUserMutation();
  const blockMutation = useBlockUserMutation();
  const unblockMutation = useUnblockUserMutation();

  useEffect(() => {
    if (query.isError) showError(query.error);
  }, [query.isError, query.error, showError]);

  const openUser = async (user: User) => {
    setSelected(user);
    setTab(0);
    setSimRemovedGroup('');
    try {
      const [g, e, ag] = await Promise.all([
        userGroupsApi.list(user.id),
        effectiveAccessApi.forUser(user.id),
        accessGroupsApi.list(undefined, true),
      ]);
      setGroups(g.data.data ?? []);
      setEffective(e.data.data.permissions ?? []);
      setAllGroups(ag.data.data ?? []);
    } catch (err) {
      showError(err);
    }
  };

  const applyUserUpdate = (user: User) => {
    setSelected(user);
    void query.refetch();
  };

  const runStatusAction = async (action: () => Promise<User>, success: string) => {
    try {
      const user = await action();
      applyUserUpdate(user);
      showMessage(success, 'success');
    } catch (err) {
      showError(err);
    }
  };

  const filteredEffective = useMemo(() => {
    return effective.filter((p) => {
      if (simRemovedGroup && p.grantedByGroups.every((g) => g.groupId === simRemovedGroup)) {
        return false;
      }
      if (simRemovedGroup) {
        const remaining = p.grantedByGroups.filter((g) => g.groupId !== simRemovedGroup);
        if (remaining.length === 0) return false;
      }
      if (permFilter && !p.code.toLowerCase().includes(permFilter.toLowerCase())) return false;
      if (groupFilter && !p.grantedByGroups.some((g) => g.groupName.includes(groupFilter) || g.groupCode.includes(groupFilter))) {
        return false;
      }
      return true;
    });
  }, [effective, permFilter, groupFilter, simRemovedGroup]);

  if (query.isLoading) return <PageLoader />;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Usuários</Typography>
        <CanAccess anyOf={[PERMISSIONS.USER_CREATE]}>
          <Button variant="contained" onClick={() => setCreateOpen(true)}>
            Novo usuário
          </Button>
        </CanAccess>
      </Stack>

      <Alert severity="info" sx={{ mb: 2 }}>
        Permissões vêm exclusivamente de grupos. Não há concessão direta ao usuário nesta versão.
      </Alert>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            label="Pesquisar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
          />
          <Button
            startIcon={<SearchIcon />}
            variant="outlined"
            onClick={() => {
              setPage(0);
              setApplied(search);
            }}
          >
            Buscar
          </Button>
        </Stack>
      </Paper>

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Login</TableCell>
              <TableCell>E-mail</TableCell>
              <TableCell>Grupos</TableCell>
              <TableCell>Situação</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(query.data?.data ?? []).map((user: User) => (
              <TableRow key={user.id} hover>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.login}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{(user.roles ?? []).join(', ') || '—'}</TableCell>
                <TableCell>
                  <Chip size="small" label={userStatusLabel(user.status)} color={userStatusColor(user.status)} />
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => void openUser(user)}>
                    Administrar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={query.data?.page.totalElements ?? 0}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="lg">
        <DialogTitle>
          {selected?.name} — {selected?.login}
        </DialogTitle>
        <DialogContent>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab label="Dados" />
            <Tab label="Grupos" />
            <Tab label="Permissões efetivas" />
          </Tabs>

          {tab === 0 && selected && (
            <UserDataTab
              user={selected}
              saving={updateMutation.isPending}
              onSave={async (payload) => {
                try {
                  const user = await updateMutation.mutateAsync({ id: selected.id, payload });
                  applyUserUpdate(user);
                  showMessage('Usuário atualizado', 'success');
                } catch (err) {
                  showError(err);
                }
              }}
              onActivate={() =>
                void runStatusAction(
                  () => activateMutation.mutateAsync(selected.id),
                  'Usuário ativado',
                )
              }
              onDeactivate={() =>
                void runStatusAction(
                  () => deactivateMutation.mutateAsync(selected.id),
                  'Usuário inativado',
                )
              }
              onBlock={() =>
                void runStatusAction(
                  () => blockMutation.mutateAsync(selected.id),
                  'Usuário bloqueado',
                )
              }
              onUnblock={() =>
                void runStatusAction(
                  () => unblockMutation.mutateAsync(selected.id),
                  'Usuário desbloqueado',
                )
              }
            />
          )}

          {tab === 1 && (
            <Box>
              <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_MEMBER_MANAGE]}>
                <Stack direction="row" spacing={1} mb={2}>
                  <TextField
                    select
                    size="small"
                    label="Adicionar grupo"
                    value={addGroupId}
                    onChange={(e) => setAddGroupId(e.target.value)}
                    sx={{ minWidth: 260 }}
                  >
                    {allGroups.map((g) => (
                      <MenuItem key={g.id} value={g.id}>
                        {g.code} — {g.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="contained"
                    disabled={!addGroupId || !selected}
                    onClick={() =>
                      void userGroupsApi
                        .assign(selected!.id, addGroupId)
                        .then(() => openUser(selected!))
                        .catch(showError)
                    }
                  >
                    Adicionar
                  </Button>
                </Stack>
              </CanAccess>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Grupo</TableCell>
                    <TableCell>Principal</TableCell>
                    <TableCell>Loja</TableCell>
                    <TableCell>Vigência</TableCell>
                    <TableCell>Situação</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {groups.map((g) => (
                    <TableRow key={g.id}>
                      <TableCell>
                        {g.groupCode} — {g.groupName}
                      </TableCell>
                      <TableCell>{g.primaryGroup ? 'Sim' : 'Não'}</TableCell>
                      <TableCell>{g.storeId ?? 'Global/org'}</TableCell>
                      <TableCell>
                        {new Date(g.validFrom).toLocaleDateString('pt-BR')}
                        {g.validTo ? ` → ${new Date(g.validTo).toLocaleDateString('pt-BR')}` : ''}
                      </TableCell>
                      <TableCell>{g.status}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          {!g.primaryGroup && (
                            <Button
                              size="small"
                              onClick={() =>
                                void userGroupsApi
                                  .setPrimary(selected!.id, g.groupId, g.storeId ?? undefined)
                                  .then(() => openUser(selected!))
                                  .catch(showError)
                              }
                            >
                              Principal
                            </Button>
                          )}
                          <Button
                            size="small"
                            color="error"
                            onClick={() =>
                              void userGroupsApi
                                .remove(selected!.id, g.id, 'Removido na administração')
                                .then(() => openUser(selected!))
                                .catch(showError)
                            }
                          >
                            Remover
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}

          {tab === 2 && (
            <Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} mb={2}>
                <TextField
                  size="small"
                  label="Pesquisar permissão"
                  value={permFilter}
                  onChange={(e) => setPermFilter(e.target.value)}
                  fullWidth
                />
                <TextField
                  size="small"
                  label="Filtrar por grupo"
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  fullWidth
                />
                <TextField
                  select
                  size="small"
                  label="Simular remoção de grupo"
                  value={simRemovedGroup}
                  onChange={(e) => setSimRemovedGroup(e.target.value)}
                  sx={{ minWidth: 220 }}
                >
                  <MenuItem value="">Nenhuma</MenuItem>
                  {groups.map((g) => (
                    <MenuItem key={g.groupId} value={g.groupId}>
                      {g.groupName}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              {simRemovedGroup && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Simulação visual — nenhuma alteração foi persistida.
                </Alert>
              )}
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Permissão</TableCell>
                    <TableCell>Origem</TableCell>
                    <TableCell>Escopo</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredEffective.map((p) => {
                    const sensitive = SENSITIVE.some((s) => p.code.includes(s));
                    return (
                      <TableRow key={p.code}>
                        <TableCell>
                          <Typography color={sensitive ? 'error' : 'text.primary'}>
                            {p.code}
                            {sensitive ? ' ⚠' : ''}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {p.grantedByGroups
                            .filter((g) => !simRemovedGroup || g.groupId !== simRemovedGroup)
                            .map((g) => g.groupName)
                            .join(', ') || '—'}
                        </TableCell>
                        <TableCell>
                          {p.scopes.map((s) => s.type + (s.storeId ? `:${s.storeId.slice(0, 8)}` : '')).join('; ')}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            onClick={() =>
                              void effectiveAccessApi
                                .explain(selected!.id, p.code)
                                .then((r) => window.alert(r.data.data.explanation))
                                .catch(showError)
                            }
                          >
                            Explicar
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>

      <CreateUserDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        roles={(rolesQuery.data ?? []).map((r) => ({ code: r.code, name: r.name }))}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
          setCreateOpen(false);
        }}
        error={showError}
      />
    </Box>
  );
}

function UserDataTab({
  user,
  saving,
  onSave,
  onActivate,
  onDeactivate,
  onBlock,
  onUnblock,
}: {
  user: User;
  saving: boolean;
  onSave: (payload: UserUpdatePayload) => Promise<void>;
  onActivate: () => void;
  onDeactivate: () => void;
  onBlock: () => void;
  onUnblock: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [login, setLogin] = useState(user.login);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setLogin(user.login);
  }, [user.id, user.name, user.email, user.login]);

  const dirty =
    name.trim() !== user.name ||
    email.trim().toLowerCase() !== user.email.toLowerCase() ||
    login.trim().toLowerCase() !== user.login.toLowerCase();

  const canSave = dirty && name.trim() && email.trim() && login.trim() && !saving;

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        <Chip size="small" label={userStatusLabel(user.status)} color={userStatusColor(user.status)} />
        <Typography variant="body2" color="text.secondary">
          Grupos e permissões são geridos nas abas seguintes.
        </Typography>
      </Stack>

      <CanAccess
        anyOf={[PERMISSIONS.USER_UPDATE]}
        fallback={
          <Stack spacing={1}>
            <Typography>
              <strong>Nome:</strong> {user.name}
            </Typography>
            <Typography>
              <strong>Login:</strong> {user.login}
            </Typography>
            <Typography>
              <strong>E-mail:</strong> {user.email}
            </Typography>
            <Alert severity="info">Você não tem permissão para editar os dados cadastrais.</Alert>
          </Stack>
        }
      >
        <Stack spacing={2}>
          <TextField
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="Login"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            required
            type="email"
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button
              variant="contained"
              disabled={!canSave}
              onClick={() =>
                void onSave({
                  name: name.trim(),
                  email: email.trim(),
                  login: login.trim(),
                })
              }
            >
              {saving ? 'Salvando…' : 'Salvar alterações'}
            </Button>
          </Stack>
        </Stack>
      </CanAccess>

      <CanAccess anyOf={[PERMISSIONS.USER_UPDATE, PERMISSIONS.USER_DELETE]}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {user.status !== 'ACTIVE' && (
            <CanAccess anyOf={[PERMISSIONS.USER_UPDATE]}>
              <Button size="small" variant="outlined" onClick={onActivate}>
                Ativar
              </Button>
            </CanAccess>
          )}
          {user.status === 'ACTIVE' && (
            <CanAccess anyOf={[PERMISSIONS.USER_DELETE]}>
              <Button size="small" variant="outlined" color="warning" onClick={onDeactivate}>
                Inativar
              </Button>
            </CanAccess>
          )}
          {user.status !== 'BLOCKED' && (
            <CanAccess anyOf={[PERMISSIONS.USER_UPDATE]}>
              <Button size="small" variant="outlined" color="error" onClick={onBlock}>
                Bloquear
              </Button>
            </CanAccess>
          )}
          {user.status === 'BLOCKED' && (
            <CanAccess anyOf={[PERMISSIONS.USER_UPDATE]}>
              <Button size="small" variant="outlined" onClick={onUnblock}>
                Desbloquear
              </Button>
            </CanAccess>
          )}
        </Stack>
      </CanAccess>
    </Stack>
  );
}

function CreateUserDialog({
  open,
  onClose,
  roles,
  onCreate,
  error,
}: {
  open: boolean;
  onClose: () => void;
  roles: { code: string; name: string }[];
  onCreate: (payload: {
    name: string;
    email: string;
    login: string;
    password: string;
    roleCodes: string[];
  }) => Promise<void>;
  error: (e: unknown) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [roleCodes, setRoleCodes] = useState<string[]>(['SELLER']);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Novo usuário</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Login" value={login} onChange={(e) => setLogin(e.target.value)} />
          <TextField label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Senha temporária"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextField
            select
            SelectProps={{ multiple: true }}
            label="Grupos"
            value={roleCodes}
            onChange={(e) =>
              setRoleCodes(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)
            }
          >
            {roles.map((r) => (
              <MenuItem key={r.code} value={r.code}>
                {r.code} — {r.name}
              </MenuItem>
            ))}
          </TextField>
          <Alert severity="info">
            Telefone, funcionário vinculado, convite e expiração entram em iterações seguintes do cadastro.
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={() =>
            void onCreate({ name, email, login, password, roleCodes }).catch(error)
          }
        >
          Criar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
