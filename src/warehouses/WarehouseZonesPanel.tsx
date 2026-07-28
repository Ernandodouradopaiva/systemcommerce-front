import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PERMISSIONS } from '@/types/permissions';
import type { WarehouseAisle, WarehouseRack } from '@/warehouses/types';
import {
  useAislesQuery,
  useCreateAisleMutation,
  useCreateRackMutation,
  useCreateShelfMutation,
  useCreateZoneMutation,
  useRacksQuery,
  useRemoveAisleMutation,
  useRemoveRackMutation,
  useRemoveShelfMutation,
  useRemoveZoneMutation,
  useShelvesQuery,
  useZonesQuery,
} from '@/warehouses/useWarehouses';

type SimpleFormState = { code: string; name: string };
const emptySimpleForm: SimpleFormState = { code: '', name: '' };

function ShelvesList({ rack }: { rack: WarehouseRack }) {
  const { showError, showMessage } = useGlobalError();
  const shelvesQuery = useShelvesQuery(rack.id);
  const createMutation = useCreateShelfMutation(rack.id);
  const removeMutation = useRemoveShelfMutation(rack.id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<SimpleFormState>(emptySimpleForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const onCreate = async () => {
    try {
      await createMutation.mutateAsync({ code: form.code.trim(), name: form.name.trim() || undefined });
      showMessage('Prateleira criada', 'success');
      setDialogOpen(false);
      setForm(emptySimpleForm);
    } catch (error) {
      showError(error);
    }
  };

  const onRemove = async () => {
    if (!deleteId) return;
    try {
      await removeMutation.mutateAsync(deleteId);
      showMessage('Prateleira removida', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={1} pl={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Prateleiras
        </Typography>
        <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
          <Button size="small" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Nova prateleira
          </Button>
        </CanAccess>
      </Stack>
      {shelvesQuery.isLoading ? (
        <InlineLoader label="Carregando prateleiras..." />
      ) : (
        <List dense>
          {(shelvesQuery.data ?? []).map((shelf) => (
            <ListItem
              key={shelf.id}
              secondaryAction={
                <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
                  <IconButton size="small" onClick={() => setDeleteId(shelf.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CanAccess>
              }
            >
              <ListItemText primary={`${shelf.code}${shelf.name ? ` — ${shelf.name}` : ''}`} />
            </ListItem>
          ))}
          {(shelvesQuery.data ?? []).length === 0 ? (
            <Typography variant="body2" color="text.secondary" pl={2}>
              Nenhuma prateleira cadastrada.
            </Typography>
          ) : null}
        </List>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Nova prateleira</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" disabled={!form.code.trim()} onClick={() => void onCreate()}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Remover prateleira"
        description="Confirma a remoção desta prateleira?"
        confirmLabel="Remover"
        loading={removeMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void onRemove()}
      />
    </Stack>
  );
}

function RacksList({ aisle }: { aisle: WarehouseAisle }) {
  const { showError, showMessage } = useGlobalError();
  const racksQuery = useRacksQuery(aisle.id);
  const createMutation = useCreateRackMutation(aisle.id);
  const removeMutation = useRemoveRackMutation(aisle.id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<SimpleFormState>(emptySimpleForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const onCreate = async () => {
    try {
      await createMutation.mutateAsync({ code: form.code.trim(), name: form.name.trim() || undefined });
      showMessage('Rack criado', 'success');
      setDialogOpen(false);
      setForm(emptySimpleForm);
    } catch (error) {
      showError(error);
    }
  };

  const onRemove = async () => {
    if (!deleteId) return;
    try {
      await removeMutation.mutateAsync(deleteId);
      showMessage('Rack removido', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={1} pl={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Racks
        </Typography>
        <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
          <Button size="small" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Novo rack
          </Button>
        </CanAccess>
      </Stack>
      {racksQuery.isLoading ? (
        <InlineLoader label="Carregando racks..." />
      ) : (
        (racksQuery.data ?? []).map((rack) => (
          <Accordion key={rack.id} disableGutters>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center">
                <Typography variant="body2">
                  {rack.code}
                  {rack.name ? ` — ${rack.name}` : ''}
                </Typography>
                <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(rack.id);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CanAccess>
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <ShelvesList rack={rack} />
            </AccordionDetails>
          </Accordion>
        ))
      )}
      {(racksQuery.data ?? []).length === 0 && !racksQuery.isLoading ? (
        <Typography variant="body2" color="text.secondary" pl={2}>
          Nenhum rack cadastrado.
        </Typography>
      ) : null}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Novo rack</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" disabled={!form.code.trim()} onClick={() => void onCreate()}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Remover rack"
        description="Confirma a remoção deste rack e suas prateleiras?"
        confirmLabel="Remover"
        loading={removeMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void onRemove()}
      />
    </Stack>
  );
}

function AislesList({ zoneId }: { zoneId: string }) {
  const { showError, showMessage } = useGlobalError();
  const aislesQuery = useAislesQuery(zoneId);
  const createMutation = useCreateAisleMutation(zoneId);
  const removeMutation = useRemoveAisleMutation(zoneId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<SimpleFormState>(emptySimpleForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const onCreate = async () => {
    try {
      await createMutation.mutateAsync({ code: form.code.trim(), name: form.name.trim() || undefined });
      showMessage('Corredor criado', 'success');
      setDialogOpen(false);
      setForm(emptySimpleForm);
    } catch (error) {
      showError(error);
    }
  };

  const onRemove = async () => {
    if (!deleteId) return;
    try {
      await removeMutation.mutateAsync(deleteId);
      showMessage('Corredor removido', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={1} pl={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Corredores
        </Typography>
        <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
          <Button size="small" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Novo corredor
          </Button>
        </CanAccess>
      </Stack>
      {aislesQuery.isLoading ? (
        <InlineLoader label="Carregando corredores..." />
      ) : (
        (aislesQuery.data ?? []).map((aisle) => (
          <Accordion key={aisle.id} disableGutters>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center">
                <Typography variant="body2">
                  {aisle.code}
                  {aisle.name ? ` — ${aisle.name}` : ''}
                </Typography>
                <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(aisle.id);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CanAccess>
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <RacksList aisle={aisle} />
            </AccordionDetails>
          </Accordion>
        ))
      )}
      {(aislesQuery.data ?? []).length === 0 && !aislesQuery.isLoading ? (
        <Typography variant="body2" color="text.secondary" pl={2}>
          Nenhum corredor cadastrado.
        </Typography>
      ) : null}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Novo corredor</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" disabled={!form.code.trim()} onClick={() => void onCreate()}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Remover corredor"
        description="Confirma a remoção deste corredor e sua estrutura interna?"
        confirmLabel="Remover"
        loading={removeMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void onRemove()}
      />
    </Stack>
  );
}

export function WarehouseZonesPanel({ warehouseId }: { warehouseId: string }) {
  const { showError, showMessage } = useGlobalError();
  const zonesQuery = useZonesQuery(warehouseId);
  const createMutation = useCreateZoneMutation(warehouseId);
  const removeMutation = useRemoveZoneMutation(warehouseId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<SimpleFormState>(emptySimpleForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const onCreate = async () => {
    try {
      await createMutation.mutateAsync({ code: form.code.trim(), name: form.name.trim() });
      showMessage('Zona criada', 'success');
      setDialogOpen(false);
      setForm(emptySimpleForm);
    } catch (error) {
      showError(error);
    }
  };

  const onRemove = async () => {
    if (!deleteId) return;
    try {
      await removeMutation.mutateAsync(deleteId);
      showMessage('Zona removida', 'success');
    } catch (error) {
      showError(error);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography color="text.secondary">
          Estrutura física do depósito: zonas → corredores → racks → prateleiras.
        </Typography>
        <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Nova zona
          </Button>
        </CanAccess>
      </Stack>

      {zonesQuery.isLoading ? (
        <InlineLoader label="Carregando zonas..." />
      ) : (zonesQuery.data ?? []).length === 0 ? (
        <Typography color="text.secondary">Nenhuma zona cadastrada para este depósito.</Typography>
      ) : (
        (zonesQuery.data ?? []).map((zone) => (
          <Accordion key={zone.id}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center">
                <Typography fontWeight={600}>
                  {zone.code} — {zone.name}
                </Typography>
                <CanAccess permission={PERMISSIONS.STORAGE_LOCATION_MANAGE}>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(zone.id);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CanAccess>
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <AislesList zoneId={zone.id} />
            </AccordionDetails>
          </Accordion>
        ))
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Nova zona</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Código"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!form.code.trim() || !form.name.trim()}
            onClick={() => void onCreate()}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Remover zona"
        description="Confirma a remoção desta zona e toda sua estrutura interna?"
        confirmLabel="Remover"
        loading={removeMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void onRemove()}
      />
    </Stack>
  );
}
