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
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { accessGroupsApi, type AccessGroup } from '@/accessGroups/accessGroupsApi';
import { PERMISSIONS } from '@/types/permissions';

export function AdminGroupsPage() {
  const { showError, showMessage } = useGlobalError();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState<AccessGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [compareResult, setCompareResult] = useState('');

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

  const createGroup = async () => {
    setCreating(true);
    try {
      const created = await accessGroupsApi.create({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || undefined,
        groupType: 'CUSTOM',
        defaultScope: 'ORGANIZATION',
      });
      setCreateOpen(false);
      setCode('');
      setName('');
      setDescription('');
      showMessage('Grupo criado', 'success');
      navigate(`/administracao/grupos/${created.data.data.id}/permissoes`);
    } catch (err) {
      showError(err);
    } finally {
      setCreating(false);
    }
  };

  const runCompare = async () => {
    try {
      const res = await accessGroupsApi.compare(compareA, compareB);
      const d = res.data.data;
      setCompareResult(
        `Somente A: ${d.onlyInA.join(', ') || '—'}\nSomente B: ${d.onlyInB.join(', ') || '—'}\nCompartilhadas: ${d.shared.length}`,
      );
    } catch (err) {
      showError(err);
    }
  };

  if (loading && groups.length === 0) return <PageLoader />;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Grupos de usuários</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => setCompareOpen(true)}>
            Comparar
          </Button>
          <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_CREATE]}>
            <Button
              startIcon={<AddIcon />}
              variant="contained"
              onClick={() => {
                setCode('');
                setName('');
                setDescription('');
                setCreateOpen(true);
              }}
            >
              Novo grupo
            </Button>
          </CanAccess>
        </Stack>
      </Stack>

      <Alert severity="info" sx={{ mb: 2 }}>
        Edite permissões na matriz por módulo e recurso. A API valida concessões, concorrência e auditoria.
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
          <Button startIcon={<SearchIcon />} variant="outlined" onClick={() => void load()}>
            Buscar
          </Button>
        </Stack>
      </Paper>

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Código</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Usuários</TableCell>
              <TableCell>Permissões</TableCell>
              <TableCell>Escopo</TableCell>
              <TableCell>Situação</TableCell>
              <TableCell>Última alteração</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groups.map((g) => (
              <TableRow key={g.id} hover>
                <TableCell>{g.name}</TableCell>
                <TableCell>{g.code}</TableCell>
                <TableCell>{g.groupType}</TableCell>
                <TableCell>{g.userCount ?? '—'}</TableCell>
                <TableCell>{g.permissionCount ?? '—'}</TableCell>
                <TableCell>{g.defaultScope}</TableCell>
                <TableCell>
                  <Chip size="small" label={g.active ? 'Ativo' : 'Inativo'} color={g.active ? 'success' : 'default'} />
                </TableCell>
                <TableCell>{g.updatedAt ? new Date(g.updatedAt).toLocaleString('pt-BR') : '—'}</TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/administracao/grupos/${g.id}?tab=dados`}
                    >
                      Editar
                    </Button>
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/administracao/grupos/${g.id}/permissoes`}
                    >
                      Permissões
                    </Button>
                    <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_DUPLICATE]}>
                      <Button
                        size="small"
                        onClick={() =>
                          void accessGroupsApi
                            .duplicate(g.id, `${g.code}_COPY`, `${g.name} (cópia)`)
                            .then(load)
                            .catch(showError)
                        }
                      >
                        Duplicar
                      </Button>
                    </CanAccess>
                    <CanAccess anyOf={[PERMISSIONS.ACCESS_GROUP_DISABLE]}>
                      <Button
                        size="small"
                        onClick={() =>
                          void (g.active ? accessGroupsApi.deactivate(g.id) : accessGroupsApi.activate(g.id))
                            .then(load)
                            .catch(showError)
                        }
                      >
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

      <Dialog open={createOpen} onClose={() => !creating && setCreateOpen(false)} fullWidth maxWidth="sm">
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
            <Alert severity="info">
              Após criar, você será direcionado à matriz de permissões do grupo.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={creating}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={creating || !code.trim() || !name.trim()}
            onClick={() => void createGroup()}
          >
            {creating ? 'Criando…' : 'Criar e editar permissões'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Comparar grupos</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              select
              SelectProps={{ native: true }}
              label="Grupo A"
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
            >
              <option value="" />
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </TextField>
            <TextField
              select
              SelectProps={{ native: true }}
              label="Grupo B"
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
            >
              <option value="" />
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </TextField>
            {compareResult && (
              <Typography component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                {compareResult}
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompareOpen(false)}>Fechar</Button>
          <Button variant="contained" disabled={!compareA || !compareB} onClick={() => void runCompare()}>
            Comparar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
