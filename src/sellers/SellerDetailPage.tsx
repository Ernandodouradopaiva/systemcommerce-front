import EditIcon from '@mui/icons-material/Edit';
import StoreIcon from '@mui/icons-material/Store';
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { CanAccess } from '@/auth/CanAccess';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import {
  useEmployeeActingStoresQuery,
  useEmployeeQuery,
} from '@/employees/useEmployees';
import type { SellerStoreAssignment } from '@/sellers/types';
import {
  formatPercent,
  sellerAssignmentStatusLabel,
  sellerStatusColor,
  sellerStatusLabel,
} from '@/sellers/types';
import {
  useAuthorizeSellerStoreMutation,
  useDisableSellerMutation,
  useRevokeSellerStoreMutation,
  useSellerAllowedStoresQuery,
  useSellerDiscountLimitQuery,
  useSellerQuery,
  useSellerStoreHistoryQuery,
  useUpdateSellerMutation,
} from '@/sellers/useSellers';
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

export function SellerDetailPage() {
  const { id } = useParams();
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId, stores } = useCurrentStore();

  const sellerQuery = useSellerQuery(currentStoreId, id);
  const employeeQuery = useEmployeeQuery(currentStoreId, sellerQuery.data?.employeeId);
  const actingStoresQuery = useEmployeeActingStoresQuery(
    currentStoreId,
    sellerQuery.data?.employeeId,
  );
  const allowedStoresQuery = useSellerAllowedStoresQuery(currentStoreId, id);
  const storeHistoryQuery = useSellerStoreHistoryQuery(currentStoreId, id);
  const discountLimitQuery = useSellerDiscountLimitQuery(currentStoreId, id);

  const updateMutation = useUpdateSellerMutation(currentStoreId, id ?? '');
  const disableMutation = useDisableSellerMutation(currentStoreId);

  const [editOpen, setEditOpen] = useState(false);
  const [authorizeOpen, setAuthorizeOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<SellerStoreAssignment | null>(null);

  if (sellerQuery.isLoading) {
    return <PageLoader label="Carregando vendedor..." />;
  }

  if (sellerQuery.isError || !sellerQuery.data) {
    return <Alert severity="error">Vendedor não encontrado ou indisponível.</Alert>;
  }

  const seller = sellerQuery.data;
  const employee = employeeQuery.data;
  const allowedStores = allowedStoresQuery.data ?? [];
  const storeHistory = storeHistoryQuery.data ?? [];
  const actingStores = actingStoresQuery.data ?? [];

  const handleDisable = async () => {
    if (!id) {
      return;
    }
    try {
      await disableMutation.mutateAsync(id);
      showMessage('Vendedor desabilitado pela API', 'success');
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
            <Typography variant="h4">{seller.employeeName ?? seller.sellerCode}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Chip label={`Código ${seller.sellerCode}`} />
              <Chip
                label={sellerStatusLabel(seller.status)}
                color={sellerStatusColor(seller.status)}
              />
            </Stack>
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button component={RouterLink} to="/sellers" variant="outlined">
              Voltar
            </Button>
            <CanAccess permission={PERMISSIONS.SELLER_UPDATE}>
              <Button variant="contained" startIcon={<EditIcon />} onClick={() => setEditOpen(true)}>
                Editar perfil
              </Button>
              {seller.status === 'ACTIVE' ? (
                <Button color="warning" variant="outlined" onClick={() => void handleDisable()}>
                  Desabilitar
                </Button>
              ) : null}
            </CanAccess>
          </Stack>
        </Stack>
      </Paper>

      <Section title="Profissional">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Nome" value={seller.employeeName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Matrícula" value={seller.employeeRegistration} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Cargo" value={employee?.jobTitle} />
          </Grid>
          {employee ? (
            <Grid size={{ xs: 12 }}>
              <Button component={RouterLink} to={`/employees/${employee.id}`} size="small">
                Ver ficha do profissional
              </Button>
            </Grid>
          ) : null}
        </Grid>
      </Section>

      <Section title="Credencial">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Login" value={employee?.userLogin} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="E-mail" value={employee?.email} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field label="Usuário vinculado" value={employee?.userId} />
          </Grid>
        </Grid>
      </Section>

      <Section title="Lotação (RH)">
        {actingStoresQuery.isLoading ? (
          <PageLoader label="Carregando lotação..." />
        ) : actingStores.length === 0 ? (
          <Typography color="text.secondary">Sem lotação vigente registrada no RH.</Typography>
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

      <Section title="Autorização comercial">
        <Stack spacing={2}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Field
                label="Limite perfil (%)"
                value={formatPercent(seller.maxDiscountPercent)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Field
                label="Limite efetivo (API)"
                value={formatPercent(discountLimitQuery.data?.effectiveMaxDiscountPercent)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Field
                label="Meta mensal"
                value={
                  seller.monthlyTargetAmount != null ? String(seller.monthlyTargetAmount) : undefined
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Field
                label="Comissão padrão"
                value={formatPercent(seller.defaultCommissionPercent)}
              />
            </Grid>
          </Grid>

          <CanAccess permission={PERMISSIONS.SELLER_ASSIGN_STORE}>
            <Button variant="contained" startIcon={<StoreIcon />} onClick={() => setAuthorizeOpen(true)}>
              Autorizar loja
            </Button>
          </CanAccess>

          <Typography variant="subtitle2">Lojas autorizadas (vigentes)</Typography>
          {allowedStoresQuery.isLoading ? (
            <PageLoader label="Carregando autorizações..." />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Loja</TableCell>
                  <TableCell>Início</TableCell>
                  <TableCell>Limite loja</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allowedStores.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell>
                      {assignment.storeCode} — {assignment.storeName}
                    </TableCell>
                    <TableCell>{assignment.startDate}</TableCell>
                    <TableCell>{formatPercent(assignment.maxDiscountPercent)}</TableCell>
                    <TableCell>{sellerAssignmentStatusLabel(assignment.status)}</TableCell>
                    <TableCell align="right">
                      {assignment.status === 'ACTIVE' ? (
                        <CanAccess permission={PERMISSIONS.SELLER_ASSIGN_STORE}>
                          <Button size="small" onClick={() => setRevokeTarget(assignment)}>
                            Revogar
                          </Button>
                        </CanAccess>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
                {allowedStores.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary">Nenhuma loja autorizada.</Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          )}

          <Typography variant="subtitle2" mt={2}>
            Histórico de autorizações
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Loja</TableCell>
                <TableCell>Início</TableCell>
                <TableCell>Término</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {storeHistory.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell>
                    {assignment.storeCode} — {assignment.storeName}
                  </TableCell>
                  <TableCell>{assignment.startDate}</TableCell>
                  <TableCell>{assignment.endDate ?? '—'}</TableCell>
                  <TableCell>{sellerAssignmentStatusLabel(assignment.status)}</TableCell>
                </TableRow>
              ))}
              {storeHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary">Sem histórico.</Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Stack>
      </Section>

      {id ? (
        <>
          <EditSellerDialog
            open={editOpen}
            seller={seller}
            onClose={() => setEditOpen(false)}
            onSave={async (payload) => {
              try {
                await updateMutation.mutateAsync(payload);
                showMessage('Perfil atualizado com sucesso', 'success');
                setEditOpen(false);
              } catch (error) {
                showError(error);
              }
            }}
            loading={updateMutation.isPending}
          />
          <AuthorizeStoreDialog
            open={authorizeOpen}
            sellerId={id}
            stores={stores}
            currentStoreId={currentStoreId}
            onClose={() => setAuthorizeOpen(false)}
          />
          <RevokeStoreDialog
            open={Boolean(revokeTarget)}
            sellerId={id}
            assignment={revokeTarget}
            onClose={() => setRevokeTarget(null)}
          />
        </>
      ) : null}
    </Stack>
  );
}

type EditSellerDialogProps = {
  open: boolean;
  seller: NonNullable<ReturnType<typeof useSellerQuery>['data']>;
  onClose: () => void;
  onSave: (payload: {
    sellerCode: string;
    maxDiscountPercent?: number;
    allowsExternalSale?: boolean;
    allowsOtherStores?: boolean;
    monthlyTargetAmount?: number;
    defaultCommissionPercent?: number;
    notes?: string;
  }) => Promise<void>;
  loading?: boolean;
};

function EditSellerDialog({ open, seller, onClose, onSave, loading }: EditSellerDialogProps) {
  const [sellerCode, setSellerCode] = useState('');
  const [maxDiscountPercent, setMaxDiscountPercent] = useState('');
  const [allowsExternalSale, setAllowsExternalSale] = useState(false);
  const [allowsOtherStores, setAllowsOtherStores] = useState(false);
  const [monthlyTargetAmount, setMonthlyTargetAmount] = useState('');
  const [defaultCommissionPercent, setDefaultCommissionPercent] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open && seller) {
      setSellerCode(seller.sellerCode);
      setMaxDiscountPercent(
        seller.maxDiscountPercent != null ? String(seller.maxDiscountPercent) : '',
      );
      setAllowsExternalSale(Boolean(seller.allowsExternalSale));
      setAllowsOtherStores(Boolean(seller.allowsOtherStores));
      setMonthlyTargetAmount(
        seller.monthlyTargetAmount != null ? String(seller.monthlyTargetAmount) : '',
      );
      setDefaultCommissionPercent(
        seller.defaultCommissionPercent != null ? String(seller.defaultCommissionPercent) : '',
      );
      setNotes(seller.notes ?? '');
    }
  }, [open, seller]);

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Editar perfil comercial</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="Código"
            value={sellerCode}
            onChange={(event) => setSellerCode(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Limite de desconto (%)"
            type="number"
            value={maxDiscountPercent}
            onChange={(event) => setMaxDiscountPercent(event.target.value)}
            inputProps={{ min: 0, max: 100, step: 0.01 }}
            fullWidth
          />
          <TextField
            label="Meta mensal"
            type="number"
            value={monthlyTargetAmount}
            onChange={(event) => setMonthlyTargetAmount(event.target.value)}
            fullWidth
          />
          <TextField
            label="Comissão padrão (%)"
            type="number"
            value={defaultCommissionPercent}
            onChange={(event) => setDefaultCommissionPercent(event.target.value)}
            inputProps={{ min: 0, max: 100, step: 0.01 }}
            fullWidth
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={allowsExternalSale}
                onChange={(event) => setAllowsExternalSale(event.target.checked)}
              />
            }
            label="Permite venda externa"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={allowsOtherStores}
                onChange={(event) => setAllowsOtherStores(event.target.checked)}
              />
            }
            label="Permite outras lojas"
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
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={loading || !sellerCode.trim()}
          onClick={() =>
            void onSave({
              sellerCode: sellerCode.trim(),
              maxDiscountPercent: maxDiscountPercent ? Number(maxDiscountPercent) : undefined,
              allowsExternalSale,
              allowsOtherStores,
              monthlyTargetAmount: monthlyTargetAmount ? Number(monthlyTargetAmount) : undefined,
              defaultCommissionPercent: defaultCommissionPercent
                ? Number(defaultCommissionPercent)
                : undefined,
              notes: notes.trim() || undefined,
            })
          }
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function AuthorizeStoreDialog({
  open,
  sellerId,
  stores,
  currentStoreId,
  onClose,
}: {
  open: boolean;
  sellerId: string;
  stores: ReturnType<typeof useCurrentStore>['stores'];
  currentStoreId: string | null;
  onClose: () => void;
}) {
  const { showError, showMessage } = useGlobalError();
  const mutation = useAuthorizeSellerStoreMutation(currentStoreId, sellerId);

  const [storeId, setStoreId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [primary, setPrimary] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [maxDiscountPercent, setMaxDiscountPercent] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setStoreId(currentStoreId ?? stores[0]?.storeId ?? '');
      setStartDate(new Date().toISOString().slice(0, 10));
      setEndDate('');
      setPrimary(false);
      setTemporary(false);
      setMaxDiscountPercent('');
      setNotes('');
    }
  }, [open, currentStoreId, stores]);

  const onSubmit = async () => {
    if (!storeId || !startDate) {
      showMessage('Loja e data de início são obrigatórias', 'warning');
      return;
    }
    try {
      await mutation.mutateAsync({
        storeId,
        startDate,
        endDate: endDate || undefined,
        primary,
        temporary,
        maxDiscountPercent: maxDiscountPercent ? Number(maxDiscountPercent) : undefined,
        notes: notes.trim() || undefined,
      });
      showMessage('Loja autorizada com sucesso', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Autorizar loja comercial</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <FormControl fullWidth>
            <InputLabel id="seller-auth-store">Loja</InputLabel>
            <Select
              labelId="seller-auth-store"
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
          />
          <TextField
            label="Término"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Limite desconto na loja (%)"
            type="number"
            value={maxDiscountPercent}
            onChange={(event) => setMaxDiscountPercent(event.target.value)}
            fullWidth
          />
          <FormControlLabel
            control={<Checkbox checked={primary} onChange={(e) => setPrimary(e.target.checked)} />}
            label="Loja principal comercial"
          />
          <FormControlLabel
            control={
              <Checkbox checked={temporary} onChange={(e) => setTemporary(e.target.checked)} />
            }
            label="Autorização temporária"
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
          Autorizar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function RevokeStoreDialog({
  open,
  sellerId,
  assignment,
  onClose,
}: {
  open: boolean;
  sellerId: string;
  assignment: SellerStoreAssignment | null;
  onClose: () => void;
}) {
  const { showError, showMessage } = useGlobalError();
  const { currentStoreId } = useCurrentStore();
  const mutation = useRevokeSellerStoreMutation(
    currentStoreId,
    sellerId,
    assignment?.id ?? '',
  );

  const onSubmit = async () => {
    try {
      await mutation.mutateAsync();
      showMessage('Autorização revogada com sucesso', 'success');
      onClose();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Revogar autorização</DialogTitle>
      <DialogContent>
        <Typography>
          Revogar autorização comercial em {assignment?.storeCode} — {assignment?.storeName}?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Cancelar
        </Button>
        <Button color="warning" variant="contained" onClick={() => void onSubmit()} disabled={mutation.isPending}>
          Revogar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
