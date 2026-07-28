import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { EmployeeCreatePayload, EmployeeStatus, EmployeeUpdatePayload } from '@/employees/types';
import {
  useCreateEmployeeMutation,
  useEmployeeQuery,
  useUpdateEmployeeMutation,
} from '@/employees/useEmployees';
import { useCurrentStore } from '@/storeContext/StoreContext';

type Mode = 'create' | 'edit';

const emptyForm = {
  registrationNumber: '',
  name: '',
  socialName: '',
  cpf: '',
  rg: '',
  birthDate: '',
  email: '',
  phone: '',
  mobile: '',
  admissionDate: '',
  terminationDate: '',
  jobTitle: '',
  status: 'ACTIVE' as EmployeeStatus,
  canSell: false,
  notes: '',
};

function employeeToForm(employee: NonNullable<ReturnType<typeof useEmployeeQuery>['data']>) {
  return {
    registrationNumber: employee.registrationNumber,
    name: employee.name,
    socialName: employee.socialName ?? '',
    cpf: employee.cpf ?? '',
    rg: employee.rg ?? '',
    birthDate: employee.birthDate ?? '',
    email: employee.email ?? '',
    phone: employee.phone ?? '',
    mobile: employee.mobile ?? '',
    admissionDate: employee.admissionDate ?? '',
    terminationDate: employee.terminationDate ?? '',
    jobTitle: employee.jobTitle ?? '',
    status: employee.status,
    canSell: Boolean(employee.canSell),
    notes: employee.notes ?? '',
  };
}

function toPayload(
  values: typeof emptyForm,
): EmployeeCreatePayload | EmployeeUpdatePayload {
  return {
    registrationNumber: values.registrationNumber.trim(),
    name: values.name.trim(),
    socialName: values.socialName.trim() || undefined,
    cpf: values.cpf.trim() || undefined,
    rg: values.rg.trim() || undefined,
    birthDate: values.birthDate || undefined,
    email: values.email.trim() || undefined,
    phone: values.phone.trim() || undefined,
    mobile: values.mobile.trim() || undefined,
    admissionDate: values.admissionDate || undefined,
    terminationDate: values.terminationDate || undefined,
    jobTitle: values.jobTitle.trim() || undefined,
    status: values.status,
    canSell: values.canSell,
    notes: values.notes.trim() || undefined,
  };
}

export function EmployeeFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage } = useGlobalError();
  const { currentStoreId, currentOrganizationId } = useCurrentStore();
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const employeeQuery = useEmployeeQuery(currentStoreId, mode === 'edit' ? id : undefined);
  const createMutation = useCreateEmployeeMutation(currentStoreId);
  const updateMutation = useUpdateEmployeeMutation(currentStoreId, id ?? '');

  useEffect(() => {
    if (mode === 'edit' && employeeQuery.data) {
      setForm(employeeToForm(employeeQuery.data));
    }
  }, [mode, employeeQuery.data]);

  const updateField = <K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async () => {
    setFormError(null);
    if (!form.registrationNumber.trim() || !form.name.trim()) {
      setFormError('Matrícula e nome são obrigatórios.');
      return;
    }
    const payload = toPayload(form);
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync({
          ...payload,
          organizationId: currentOrganizationId ?? undefined,
        });
        showMessage('Profissional criado com sucesso', 'success');
        navigate(`/employees/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(payload);
      showMessage('Profissional atualizado com sucesso', 'success');
      navigate(`/employees/${updated.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao salvar profissional';
      setFormError(message);
    }
  };

  if (mode === 'edit' && employeeQuery.isLoading) {
    return <PageLoader label="Carregando profissional..." />;
  }

  if (mode === 'edit' && employeeQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o profissional.</Alert>;
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h4">
            {mode === 'create' ? 'Novo profissional' : 'Editar profissional'}
          </Typography>
          <Typography color="text.secondary">
            Dados profissionais. Vínculo com usuário e lotação são gerenciados na ficha do
            profissional.
          </Typography>
          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
            <TextField
              label="Matrícula"
              value={form.registrationNumber}
              onChange={(event) => updateField('registrationNumber', event.target.value)}
              required
              sx={{ minWidth: 160, flex: 1 }}
            />
            <TextField
              label="Nome"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              required
              sx={{ minWidth: 220, flex: 2 }}
            />
            <TextField
              label="Nome social"
              value={form.socialName}
              onChange={(event) => updateField('socialName', event.target.value)}
              sx={{ minWidth: 200, flex: 1 }}
            />
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
            <TextField
              label="CPF"
              value={form.cpf}
              onChange={(event) => updateField('cpf', event.target.value)}
              sx={{ minWidth: 160 }}
            />
            <TextField
              label="RG"
              value={form.rg}
              onChange={(event) => updateField('rg', event.target.value)}
              sx={{ minWidth: 160 }}
            />
            <TextField
              label="Data de nascimento"
              type="date"
              value={form.birthDate}
              onChange={(event) => updateField('birthDate', event.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ minWidth: 180 }}
            />
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
            <TextField
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              sx={{ minWidth: 220, flex: 1 }}
            />
            <TextField
              label="Telefone"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              sx={{ minWidth: 160 }}
            />
            <TextField
              label="Celular"
              value={form.mobile}
              onChange={(event) => updateField('mobile', event.target.value)}
              sx={{ minWidth: 160 }}
            />
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
            <TextField
              label="Admissão"
              type="date"
              value={form.admissionDate}
              onChange={(event) => updateField('admissionDate', event.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ minWidth: 180 }}
            />
            <TextField
              label="Desligamento"
              type="date"
              value={form.terminationDate}
              onChange={(event) => updateField('terminationDate', event.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ minWidth: 180 }}
            />
            <TextField
              label="Cargo"
              value={form.jobTitle}
              onChange={(event) => updateField('jobTitle', event.target.value)}
              sx={{ minWidth: 200, flex: 1 }}
            />
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="employee-form-status">Situação</InputLabel>
              <Select
                labelId="employee-form-status"
                label="Situação"
                value={form.status}
                onChange={(event) => updateField('status', event.target.value as EmployeeStatus)}
              >
                <MenuItem value="ACTIVE">Ativo</MenuItem>
                <MenuItem value="INACTIVE">Inativo</MenuItem>
                <MenuItem value="ON_LEAVE">Afastado</MenuItem>
                <MenuItem value="TERMINATED">Desligado</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          <FormControlLabel
            control={
              <Checkbox
                checked={form.canSell}
                onChange={(event) => updateField('canSell', event.target.checked)}
              />
            }
            label="Pode atuar como vendedor (habilitação comercial separada)"
          />

          <TextField
            label="Observações"
            value={form.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            multiline
            minRows={3}
            fullWidth
          />

          <Box display="flex" gap={1} flexWrap="wrap">
            <Button
              component={RouterLink}
              to={mode === 'edit' && id ? `/employees/${id}` : '/employees'}
              variant="outlined"
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button variant="contained" onClick={() => void onSubmit()} disabled={isSubmitting}>
              {mode === 'create' ? 'Criar' : 'Salvar'}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}

export function EmployeeCreatePage() {
  return <EmployeeFormPage mode="create" />;
}

export function EmployeeEditPage() {
  return <EmployeeFormPage mode="edit" />;
}
