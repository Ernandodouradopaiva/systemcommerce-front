import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Checkbox,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { AssignmentType, EmployeeAssignment } from '@/employees/types';
import {
  useCreateEmployeeAssignmentMutation,
  useEndEmployeeAssignmentMutation,
} from '@/employees/useEmployees';
import { useCurrentStore } from '@/storeContext/StoreContext';

type CreateAssignmentDialogProps = {
  open: boolean;
  employeeId: string;
  assignmentType: AssignmentType;
  onClose: () => void;
};

export function CreateAssignmentDialog({
  open,
  employeeId,
  assignmentType,
  onClose,
}: CreateAssignmentDialogProps) {
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId, stores } = useCurrentStore();
  const mutation = useCreateEmployeeAssignmentMutation(currentStoreId, employeeId);

  const [storeId, setStoreId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [primaryAssignment, setPrimaryAssignment] = useState(assignmentType === 'PERMANENT');
  const [storeRole, setStoreRole] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    setStoreId(currentStoreId ?? stores[0]?.storeId ?? '');
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate('');
    setPrimaryAssignment(assignmentType === 'PERMANENT');
    setStoreRole('');
    setNotes('');
  }, [open, assignmentType, currentStoreId, stores]);

  const title =
    assignmentType === 'TEMPORARY' ? 'Nova lotação temporária' : 'Nova lotação permanente';

  const onSubmit = async () => {
    if (!storeId || !startDate) {
      showMessage('Loja e data de início são obrigatórias', 'warning');
      return;
    }
    try {
      await mutation.mutateAsync({
        storeId,
        assignmentType,
        startDate,
        endDate: endDate || undefined,
        primaryAssignment,
        storeRole: storeRole.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      showMessage('Lotação criada com sucesso', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <FormControl fullWidth>
            <InputLabel id="assignment-store-label">Loja</InputLabel>
            <Select
              labelId="assignment-store-label"
              label="Loja"
              value={storeId}
              onChange={(event) => setStoreId(event.target.value)}
            >
              {stores.map((store) => (
                <MenuItem key={store.storeId} value={store.storeId}>
                  {store.storeCode} — {store.storeName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Início"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
            required
          />
          {assignmentType === 'TEMPORARY' ? (
            <TextField
              label="Término previsto"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          ) : null}
          <TextField
            label="Função na loja"
            value={storeRole}
            onChange={(event) => setStoreRole(event.target.value)}
            fullWidth
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={primaryAssignment}
                onChange={(event) => setPrimaryAssignment(event.target.checked)}
              />
            }
            label="Loja principal"
          />
          <TextField
            label="Observações"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={() => void onSubmit()} disabled={mutation.isPending}>
          Criar lotação
        </Button>
      </DialogActions>
    </Dialog>
  );
}

type EndAssignmentDialogProps = {
  open: boolean;
  employeeId: string;
  assignment: EmployeeAssignment | null;
  onClose: () => void;
};

export function EndAssignmentDialog({
  open,
  employeeId,
  assignment,
  onClose,
}: EndAssignmentDialogProps) {
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId } = useCurrentStore();
  const mutation = useEndEmployeeAssignmentMutation(
    currentStoreId,
    employeeId,
    assignment?.id ?? '',
  );

  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setEndDate(new Date().toISOString().slice(0, 10));
      setNotes('');
    }
  }, [open]);

  const onSubmit = async () => {
    if (!assignment || !endDate) {
      showMessage('Data de término é obrigatória', 'warning');
      return;
    }
    try {
      await mutation.mutateAsync({ endDate, notes: notes.trim() || undefined });
      showMessage('Lotação encerrada com sucesso', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Encerrar lotação</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {assignment ? (
            <Stack spacing={0.5}>
              <strong>
                {assignment.storeCode} — {assignment.storeName}
              </strong>
            </Stack>
          ) : null}
          <TextField
            label="Data de término"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
            required
          />
          <TextField
            label="Observações"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="warning"
          onClick={() => void onSubmit()}
          disabled={mutation.isPending}
        >
          Encerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

type LinkUserDialogProps = {
  open: boolean;
  employeeId: string;
  onClose: () => void;
  onSelectUser: (userId: string) => Promise<void>;
  loading?: boolean;
};

export function LinkUserDialog({
  open,
  employeeId: _employeeId,
  onClose,
  onSelectUser,
  loading,
}: LinkUserDialogProps) {
  const [userId, setUserId] = useState('');

  useEffect(() => {
    if (!open) {
      setUserId('');
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Vincular credencial (usuário)</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="ID do usuário"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            helperText="Informe o UUID do usuário retornado pela API de usuários."
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={!userId.trim() || loading}
          onClick={() => void onSelectUser(userId.trim())}
        >
          Vincular
        </Button>
      </DialogActions>
    </Dialog>
  );
}
