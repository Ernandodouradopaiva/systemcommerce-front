import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { PageLoader } from '@/components/PageLoader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import type { SupplierPayload, SupplierType, TaxContributorIndicator } from '@/suppliers/types';
import {
  useCreateSupplierMutation,
  useSupplierQuery,
  useUpdateSupplierMutation,
} from '@/suppliers/useSuppliers';

type Mode = 'create' | 'edit';

const emptyForm: SupplierPayload = {
  code: '',
  type: 'PJ',
  document: '',
  stateRegistration: '',
  legalName: '',
  tradeName: '',
  contactName: '',
  phone: '',
  mobile: '',
  email: '',
  website: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  notes: '',
  municipalRegistration: '',
  taxContributorIndicator: null,
  category: '',
};

const TAX_CONTRIBUTOR_OPTIONS: { value: TaxContributorIndicator; label: string }[] = [
  { value: 'CONTRIBUTOR', label: 'Contribuinte ICMS' },
  { value: 'EXEMPT', label: 'Isento' },
  { value: 'NON_CONTRIBUTOR', label: 'Não contribuinte' },
];

function clean(payload: SupplierPayload): SupplierPayload {
  const trim = (v?: string | null) => {
    const t = v?.trim();
    return t ? t : null;
  };
  return {
    code: payload.code.trim(),
    type: payload.type,
    document: payload.document.replace(/\D/g, ''),
    stateRegistration: trim(payload.stateRegistration),
    legalName: payload.legalName.trim(),
    tradeName: trim(payload.tradeName),
    contactName: trim(payload.contactName),
    phone: trim(payload.phone),
    mobile: trim(payload.mobile),
    email: trim(payload.email),
    website: trim(payload.website),
    zipCode: trim(payload.zipCode)?.replace(/\D/g, '') ?? null,
    street: trim(payload.street),
    number: trim(payload.number),
    complement: trim(payload.complement),
    district: trim(payload.district),
    city: trim(payload.city),
    state: trim(payload.state)?.toUpperCase() ?? null,
    notes: trim(payload.notes),
    municipalRegistration: trim(payload.municipalRegistration),
    taxContributorIndicator: payload.taxContributorIndicator ?? null,
    category: trim(payload.category),
  };
}

export function SupplierFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage, showError } = useGlobalError();
  const [form, setForm] = useState<SupplierPayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const supplierQuery = useSupplierQuery(mode === 'edit' ? id : undefined);
  const createMutation = useCreateSupplierMutation();
  const updateMutation = useUpdateSupplierMutation(id ?? '');

  useEffect(() => {
    if (mode === 'edit' && supplierQuery.data) {
      const s = supplierQuery.data;
      setForm({
        code: s.code,
        type: s.type,
        document: s.document,
        stateRegistration: s.stateRegistration ?? '',
        legalName: s.legalName,
        tradeName: s.tradeName ?? '',
        contactName: s.contactName ?? '',
        phone: s.phone ?? '',
        mobile: s.mobile ?? '',
        email: s.email ?? '',
        website: s.website ?? '',
        zipCode: s.zipCode ?? '',
        street: s.street ?? '',
        number: s.number ?? '',
        complement: s.complement ?? '',
        district: s.district ?? '',
        city: s.city ?? '',
        state: s.state ?? '',
        notes: s.notes ?? '',
        municipalRegistration: s.municipalRegistration ?? '',
        taxContributorIndicator: s.taxContributorIndicator ?? null,
        category: s.category ?? '',
      });
    }
  }, [mode, supplierQuery.data]);

  const set =
    (field: keyof SupplierPayload) =>
    (value: string) =>
      setForm((prev) => ({ ...prev, [field]: value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const payload = clean(form);
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        showMessage('Fornecedor criado com sucesso', 'success');
        navigate(`/suppliers/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(payload);
      showMessage('Fornecedor atualizado com sucesso', 'success');
      navigate(`/suppliers/${updated.id}`);
    } catch (error) {
      showError(error);
      setFormError('Não foi possível salvar. Verifique os campos e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'edit' && supplierQuery.isLoading) {
    return <PageLoader label="Carregando fornecedor..." />;
  }

  if (mode === 'edit' && supplierQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o fornecedor.</Alert>;
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} mb={2}>
        <Typography variant="h4">
          {mode === 'create' ? 'Novo fornecedor' : 'Editar fornecedor'}
        </Typography>
        <Typography color="text.secondary">
          A API valida documento, unicidade de código e demais regras comerciais.
        </Typography>
      </Stack>

      <Box component="form" onSubmit={(e) => void onSubmit(e)} noValidate>
        <Stack spacing={3}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <FormControl>
            <Typography variant="subtitle2" gutterBottom>
              Tipo
            </Typography>
            <RadioGroup
              row
              value={form.type}
              onChange={(e) => set('type')(e.target.value as SupplierType)}
            >
              <FormControlLabel value="PF" control={<Radio />} label="Pessoa física" />
              <FormControlLabel value="PJ" control={<Radio />} label="Pessoa jurídica" />
            </RadioGroup>
          </FormControl>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField
                label="Código"
                required
                fullWidth
                value={form.code}
                onChange={(e) => set('code')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8, md: 5 }}>
              <TextField
                label={form.type === 'PF' ? 'Nome' : 'Razão social'}
                required
                fullWidth
                value={form.legalName}
                onChange={(e) => set('legalName')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label={form.type === 'PF' ? 'CPF' : 'CNPJ'}
                required
                fullWidth
                value={form.document}
                onChange={(e) => set('document')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Nome fantasia"
                fullWidth
                value={form.tradeName ?? ''}
                onChange={(e) => set('tradeName')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Inscrição estadual"
                fullWidth
                value={form.stateRegistration ?? ''}
                onChange={(e) => set('stateRegistration')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Inscrição municipal"
                fullWidth
                value={form.municipalRegistration ?? ''}
                onChange={(e) => set('municipalRegistration')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="supplier-tax-contributor">Indicador de contribuinte</InputLabel>
                <Select
                  labelId="supplier-tax-contributor"
                  label="Indicador de contribuinte"
                  value={form.taxContributorIndicator ?? ''}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      taxContributorIndicator: (e.target.value || null) as TaxContributorIndicator | null,
                    }))
                  }
                >
                  <MenuItem value="">—</MenuItem>
                  {TAX_CONTRIBUTOR_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Categoria"
                fullWidth
                value={form.category ?? ''}
                onChange={(e) => set('category')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Contato"
                fullWidth
                value={form.contactName ?? ''}
                onChange={(e) => set('contactName')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="E-mail"
                fullWidth
                value={form.email ?? ''}
                onChange={(e) => set('email')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Telefone"
                fullWidth
                value={form.phone ?? ''}
                onChange={(e) => set('phone')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Celular"
                fullWidth
                value={form.mobile ?? ''}
                onChange={(e) => set('mobile')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Website"
                fullWidth
                value={form.website ?? ''}
                onChange={(e) => set('website')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField
                label="CEP"
                fullWidth
                value={form.zipCode ?? ''}
                onChange={(e) => set('zipCode')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8, md: 6 }}>
              <TextField
                label="Logradouro"
                fullWidth
                value={form.street ?? ''}
                onChange={(e) => set('street')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField
                label="Número"
                fullWidth
                value={form.number ?? ''}
                onChange={(e) => set('number')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Complemento"
                fullWidth
                value={form.complement ?? ''}
                onChange={(e) => set('complement')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Bairro"
                fullWidth
                value={form.district ?? ''}
                onChange={(e) => set('district')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                label="Cidade"
                fullWidth
                value={form.city ?? ''}
                onChange={(e) => set('city')(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="supplier-uf">UF</InputLabel>
                <Select
                  labelId="supplier-uf"
                  label="UF"
                  value={form.state ?? ''}
                  onChange={(e) => set('state')(e.target.value)}
                >
                  <MenuItem value="">—</MenuItem>
                  {'AC,AL,AP,AM,BA,CE,DF,ES,GO,MA,MT,MS,MG,PA,PB,PR,PE,PI,RJ,RN,RS,RO,RR,SC,SP,SE,TO'
                    .split(',')
                    .map((uf) => (
                      <MenuItem key={uf} value={uf}>
                        {uf}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Observações"
                fullWidth
                multiline
                minRows={2}
                value={form.notes ?? ''}
                onChange={(e) => set('notes')(e.target.value)}
              />
            </Grid>
          </Grid>

          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
              component={RouterLink}
              to={mode === 'edit' && id ? `/suppliers/${id}` : '/suppliers'}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {mode === 'create' ? 'Salvar' : 'Atualizar'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}

export function SupplierCreatePage() {
  return <SupplierFormPage mode="create" />;
}

export function SupplierEditPage() {
  return <SupplierFormPage mode="edit" />;
}
