import AddIcon from '@mui/icons-material/Add';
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
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  accessGroupsApi,
  type AccessGroup,
  type GroupPermission,
} from '@/accessGroups/accessGroupsApi';
import { PERMISSIONS } from '@/types/permissions';

export function AccessGroupsPage() {
  const { showError } = useGlobalError();
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState<AccessGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [detail, setDetail] = useState<AccessGroup | null>(null);
  const [perms, setPerms] = useState<GroupPermission[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await accessGroupsApi.list(search || undefined, false);
      setGroups(res.data.data ?? []);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }, [search, showError]);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetail = async (group: AccessGroup) => {
    setDetail(group);
    try {
      const res = await accessGroupsApi.permissions(group.id);
      setPerms(res.data.data ?? []);
    } catch (err) {
      showError(err);
      setPerms([]);
    }
  };

  const handleCreate = async () => {
    try {
      await accessGroupsApi.create({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || undefined,
        groupType: 'CUSTOM',
      });
      setCreateOpen(false);
      setCode('');
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      showError(err);
    }
  };

  const toggleActive = async (group: AccessGroup) => {
    try {
      if (group.active) {
        await accessGroupsApi.deactivate(group.id);
      } else {
        await accessGroupsApi.activate(group.id);
      }
      await load();
    } catch (err) {
      showError(err);
    }
  };

  if (loading && groups.length === 0) {
    return <PageLoader />;
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Grupos de usuários</Typography>
        <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_CREATE]}>
          <Button startIcon={<AddIcon />} variant="contained" onClick={() => setCreateOpen(true)}>
            Novo grupo
          </Button>
        </CanAccess>
      </Stack>

      <Alert severity="info" sx={{ mb: 2 }}>
        As permissões efetivas do usuário são a união dos grupos ativos. A autorização ocorre na API;
        esta tela apenas administra a configuração.
      </Alert>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <TextField
            size="small"
            label="Pesquisar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
          />
          <Button startIcon={<SearchIcon />} variant="outlined" onClick={() => void load()}>
            Buscar
          </Button>
        </Stack>
      </Paper>

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Nome</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Situação</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groups.map((g) => (
              <TableRow key={g.id} hover>
                <TableCell>{g.code}</TableCell>
                <TableCell>{g.name}</TableCell>
                <TableCell>{g.groupType}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={g.active ? 'Ativo' : 'Inativo'}
                    color={g.active ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" onClick={() => void openDetail(g)}>
                      Permissões
                    </Button>
                    <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_DISABLE]}>
                      <Button size="small" onClick={() => void toggleActive(g)}>
                        {g.active ? 'Inativar' : 'Ativar'}
                      </Button>
                    </CanAccess>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Novo grupo</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Código" value={code} onChange={(e) => setCode(e.target.value)} />
            <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => void handleCreate()} disabled={!code || !name}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} fullWidth maxWidth="md">
        <DialogTitle>Permissões — {detail?.name}</DialogTitle>
        <DialogContent>
          {perms.length === 0 ? (
            <Typography color="text.secondary">Nenhuma permissão direta.</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Nome</TableCell>
                  <TableCell>Escopo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {perms.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.permissionCode}</TableCell>
                    <TableCell>{p.permissionName}</TableCell>
                    <TableCell>{p.scope}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetail(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
