import EditIcon from '@mui/icons-material/Edit';
import LinkIcon from '@mui/icons-material/Link';
import {
  Alert,
  Button,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  CreateAssignmentDialog,
  EndAssignmentDialog,
  LinkUserDialog,
} from '@/employees/EmployeeAssignmentDialogs';
import type { AssignmentType, EmployeeAssignment } from '@/employees/types';
import {
  assignmentStatusLabel,
  assignmentTypeLabel,
  employeeStatusColor,
  employeeStatusLabel,
} from '@/employees/types';
import {
  useEmployeeActingStoresQuery,
  useEmployeeAssignmentsQuery,
  useEmployeeQuery,
  useLinkEmployeeUserMutation,
} from '@/employees/useEmployees';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { PERMISSIONS } from '@/types/permissions';

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography>{value && String(value).trim() ? value : '—'}</Typography>
    </Stack>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Divider sx={{ mb: 2 }} />
      {children}
    </Paper>
  );
}

export function EmployeeDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId } = useCurrentStore();
  const query = useEmployeeQuery(currentStoreId, id);
  const assignmentsQuery = useEmployeeAssignmentsQuery(currentStoreId, id);
  const actingStoresQuery = useEmployeeActingStoresQuery(currentStoreId, id);
  const linkUserMutation = useLinkEmployeeUserMutation(currentStoreId, id ?? '');

  const [createDialog, setCreateDialog] = useState<AssignmentType | null>(null);
  const [endAssignment, setEndAssignment] = useState<EmployeeAssignment | null>(null);
  const [linkUserOpen, setLinkUserOpen] = useState(false);

  if (query.isLoading) {
    return <PageLoader label="Carregando profissional..." />;
  }

  if (query.isError || !query.data) {
    return <Alert severity="error">Profissional não encontrado ou indisponível.</Alert>;
  }

  const employee = query.data;
  const assignments = assignmentsQuery.data ?? [];
  const actingStores = actingStoresQuery.data ?? [];

  const handleLinkUser = async (userId: string) => {
    try {
      await linkUserMutation.mutateAsync({ userId });
      showMessage('Usuário vinculado com sucesso', 'success');
      setLinkUserOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ md: 'flex-start' }}
          gap={2}
        >
          <Stack spacing={1}>
            <Typography variant="h4">{employee.name}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={`Matrícula ${employee.registrationNumber}`} />
              <Chip
                label={employeeStatusLabel(employee.status)}
                color={employeeStatusColor(employee.status)}
              />
              {employee.canSell ? <Chip label="Elegível venda" color="primary" variant="outlined" /> : null}
            </Stack>
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/employees" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.EMPLOYEE_UPDATE}>
              <Button
                component={RouterLink}
                to={`/employees/${employee.id}/edit`}
                variant="contained"
                startIcon={<EditIcon />}
              >
                Editar
              </Button>
            </CanAccess>
          </Stack>
        </Stack>
      </Paper>

      <Section title="Dados profissionais">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Nome social" value={employee.socialName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="CPF" value={employee.cpf} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="RG" value={employee.rg} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="E-mail" value={employee.email} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Telefone" value={employee.phone} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Celular" value={employee.mobile} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Cargo" value={employee.jobTitle} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Admissão" value={employee.admissionDate} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Desligamento" value={employee.terminationDate} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Field label="Observações" value={employee.notes} />
          </Grid>
        </Grid>
      </Section>

      <Section title="Credencial (usuário)">
        <Stack spacing={2}>
          <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
            <Field label="Login vinculado" value={employee.userLogin} />
            {employee.userId ? (
              <Chip size="small" label={`ID ${employee.userId}`} variant="outlined" />
            ) : (
              <Chip size="small" label="Sem vínculo" color="warning" />
            )}
          </Stack>
          <CanAccess permission={PERMISSIONS.EMPLOYEE_UPDATE}>
            <Button
              variant="outlined"
              startIcon={<LinkIcon />}
              onClick={() => setLinkUserOpen(true)}
            >
              Vincular usuário
            </Button>
          </CanAccess>
        </Stack>
      </Section>

      <Section title="Lotação vigente">
        {actingStoresQuery.isLoading ? (
          <PageLoader label="Carregando lojas de atuação..." />
        ) : actingStores.length === 0 ? (
          <Typography color="text.secondary">Nenhuma lotação vigente.</Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Loja</TableCell>
                <TableCell>Função</TableCell>
                <TableCell>Principal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {actingStores.map((store) => (
                <TableRow key={store.assignmentId ?? store.storeId}>
                  <TableCell>
                    {store.storeCode} — {store.storeName}
                  </TableCell>
                  <TableCell>{store.storeRole ?? '—'}</TableCell>
                  <TableCell>{store.primary ? 'Sim' : 'Não'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>

      <Section title="Histórico de lotações">
        <Stack direction="row" gap={1} flexWrap="wrap" mb={2}>
          <CanAccess permission={PERMISSIONS.EMPLOYEE_ASSIGN_STORE}>
            <Button variant="contained" onClick={() => setCreateDialog('PERMANENT')}>
              Lotação permanente
            </Button>
            <Button variant="outlined" onClick={() => setCreateDialog('TEMPORARY')}>
              Lotação temporária
            </Button>
          </CanAccess>
        </Stack>

        {assignmentsQuery.isLoading ? (
          <PageLoader label="Carregando histórico..." />
        ) : (
          <Table size="small" aria-label="Histórico de lotações">
            <TableHead>
              <TableRow>
                <TableCell>Loja</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Início</TableCell>
                <TableCell>Término</TableCell>
                <TableCell>Situação</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell>
                    {assignment.storeCode} — {assignment.storeName}
                  </TableCell>
                  <TableCell>{assignmentTypeLabel(assignment.assignmentType)}</TableCell>
                  <TableCell>{assignment.startDate}</TableCell>
                  <TableCell>{assignment.endDate ?? '—'}</TableCell>
                  <TableCell>{assignmentStatusLabel(assignment.status)}</TableCell>
                  <TableCell align="right">
                    {assignment.status === 'ACTIVE' ? (
                      <CanAccess permission={PERMISSIONS.EMPLOYEE_ASSIGN_STORE}>
                        <Button size="small" onClick={() => setEndAssignment(assignment)}>
                          Encerrar
                        </Button>
                      </CanAccess>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
              {assignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography color="text.secondary" py={1}>
                      Nenhuma lotação registrada.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        )}
      </Section>

      {id ? (
        <>
          <CreateAssignmentDialog
            open={createDialog !== null}
            employeeId={id}
            assignmentType={createDialog ?? 'PERMANENT'}
            onClose={() => setCreateDialog(null)}
          />
          <EndAssignmentDialog
            open={Boolean(endAssignment)}
            employeeId={id}
            assignment={endAssignment}
            onClose={() => setEndAssignment(null)}
          />
          <LinkUserDialog
            open={linkUserOpen}
            employeeId={id}
            onClose={() => setLinkUserOpen(false)}
            onSelectUser={handleLinkUser}
            loading={linkUserMutation.isPending}
          />
        </>
      ) : null}
    </Stack>
  );
}
