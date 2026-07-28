import AddIcon from '@mui/icons-material/Add';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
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
import { PASSWORD_POLICY_HINT, isStrongPassword } from '@/auth/passwordPolicy';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PERMISSIONS } from '@/types/permissions';
import type { User } from '@/users/types';
import { userStatusColor, userStatusLabel } from '@/users/types';
import {
  useActivateUserMutation,
  useBlockUserMutation,
  useCreateUserMutation,
  useDeactivateUserMutation,
  useRolesQuery,
  useUnblockUserMutation,
  useUsersQuery,
} from '@/users/useUsers';

export function UsersPage() {
  const { showError, showMessage } = useGlobalError();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const params = useMemo(
    () => ({ page, size: rowsPerPage, search: appliedSearch }),
    [page, rowsPerPage, appliedSearch],
  );
  const query = useUsersQuery(params);
  const activateMutation = useActivateUserMutation();
  const deactivateMutation = useDeactivateUserMutation();
  const blockMutation = useBlockUserMutation();
  const unblockMutation = useUnblockUserMutation();

  useEffect(() => {
    if (query.isError) {
      showError(query.error);
    }
  }, [query.isError, query.error, showError]);

  const runAction = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      showMessage(success, 'success');
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        gap={2}
      >
        <Stack spacing={0.5}>
          <Typography variant="h4">Usuários</Typography>
          <Typography color="text.secondary">
            Gestão de contas e perfis. Status e permissões são definidos pela API.
          </Typography>
        </Stack>
        <CanAccess permission={PERMISSIONS.USER_CREATE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
            Novo usuário
          </Button>
        </CanAccess>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
          <TextField
            fullWidth
            label="Pesquisar"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            inputProps={{ 'aria-label': 'Pesquisar usuários' }}
          />
          <Button
            variant="outlined"
            onClick={() => {
              setPage(0);
              setAppliedSearch(search.trim());
            }}
          >
            Filtrar
          </Button>
        </Stack>

        {query.isLoading ? <InlineLoader label="Carregando usuários..." /> : null}

        {!query.isLoading ? (
          <>
            <Table size="small" aria-label="Lista de usuários">
              <TableHead>
                <TableRow>
                  <TableCell>Nome</TableCell>
                  <TableCell>Login</TableCell>
                  <TableCell>E-mail</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Grupos</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(query.data?.data ?? []).map((user: User) => (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.login}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={userStatusLabel(user.status)}
                        color={userStatusColor(user.status)}
                      />
                    </TableCell>
                    <TableCell>{(user.roles ?? []).join(', ') || '—'}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" gap={1} justifyContent="flex-end" flexWrap="wrap">
                        {user.status !== 'ACTIVE' ? (
                          <CanAccess permission={PERMISSIONS.USER_UPDATE}>
                            <Button
                              size="small"
                              onClick={() =>
                                void runAction(
                                  () => activateMutation.mutateAsync(user.id),
                                  'Usuário ativado pela API',
                                )
                              }
                            >
                              Ativar
                            </Button>
                          </CanAccess>
                        ) : null}
                        {user.status === 'ACTIVE' ? (
                          <CanAccess permission={PERMISSIONS.USER_DELETE}>
                            <Button
                              size="small"
                              color="warning"
                              onClick={() =>
                                void runAction(
                                  () => deactivateMutation.mutateAsync(user.id),
                                  'Usuário inativado pela API',
                                )
                              }
                            >
                              Inativar
                            </Button>
                          </CanAccess>
                        ) : null}
                        {user.status !== 'BLOCKED' ? (
                          <CanAccess permission={PERMISSIONS.USER_UPDATE}>
                            <Button
                              size="small"
                              color="error"
                              onClick={() =>
                                void runAction(
                                  () => blockMutation.mutateAsync(user.id),
                                  'Usuário bloqueado pela API',
                                )
                              }
                            >
                              Bloquear
                            </Button>
                          </CanAccess>
                        ) : (
                          <CanAccess permission={PERMISSIONS.USER_UPDATE}>
                            <Button
                              size="small"
                              onClick={() =>
                                void runAction(
                                  () => unblockMutation.mutateAsync(user.id),
                                  'Usuário desbloqueado pela API',
                                )
                              }
                            >
                              Desbloquear
                            </Button>
                          </CanAccess>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {(query.data?.data ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>Nenhum usuário encontrado.</TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={query.data?.page.totalElements ?? 0}
              page={page}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
              labelRowsPerPage="Linhas"
            />
          </>
        ) : null}
      </Paper>

      <CreateUserDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </Stack>
  );
}

function CreateUserDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { showError, showMessage } = useGlobalError();
  const rolesQuery = useRolesQuery(open);
  const createMutation = useCreateUserMutation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [roleCodes, setRoleCodes] = useState<string[]>(['SELLER']);

  useEffect(() => {
    if (!open) {
      setName('');
      setEmail('');
      setLogin('');
      setPassword('');
      setRoleCodes(['SELLER']);
    }
  }, [open]);

  const onSubmit = async () => {
    if (!name.trim() || !email.trim() || !login.trim() || !password) {
      showMessage('Preencha todos os campos obrigatórios', 'warning');
      return;
    }
    if (!isStrongPassword(password)) {
      showMessage(PASSWORD_POLICY_HINT, 'warning');
      return;
    }
    if (roleCodes.length === 0) {
      showMessage('Selecione ao menos um grupo', 'warning');
      return;
    }
    try {
      await createMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        login: login.trim(),
        password,
        roleCodes,
      });
      showMessage('Usuário criado pela API', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={createMutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Novo usuário</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="Nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            fullWidth
            required
            inputProps={{ 'aria-label': 'Nome do usuário' }}
          />
          <TextField
            label="E-mail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            fullWidth
            required
            inputProps={{ 'aria-label': 'E-mail do usuário' }}
          />
          <TextField
            label="Login"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            fullWidth
            required
            inputProps={{ 'aria-label': 'Login do usuário' }}
          />
          <TextField
            label="Senha"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            fullWidth
            required
            helperText={PASSWORD_POLICY_HINT}
            inputProps={{ 'aria-label': 'Senha do usuário' }}
          />
          <FormControl fullWidth>
            <InputLabel id="user-roles-label">Grupos</InputLabel>
            <Select
              labelId="user-roles-label"
              multiple
              value={roleCodes}
              onChange={(event) =>
                setRoleCodes(
                  typeof event.target.value === 'string'
                    ? event.target.value.split(',')
                    : event.target.value,
                )
              }
              input={<OutlinedInput label="Grupos" />}
              inputProps={{ 'aria-label': 'Grupos do usuário' }}
            >
              {(rolesQuery.data ?? []).map((role) => (
                <MenuItem key={role.id} value={role.code}>
                  {role.code} — {role.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={createMutation.isPending}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={() => void onSubmit()} disabled={createMutation.isPending}>
          Criar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
