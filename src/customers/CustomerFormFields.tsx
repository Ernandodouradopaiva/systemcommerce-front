import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import type { Control, FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import type { CustomerFormValues } from '@/customers/customerFormSchema';
import { formatCep, formatDocument, formatPhone } from '@/utils/masks';

type Props = {
  register: UseFormRegister<CustomerFormValues>;
  control: Control<CustomerFormValues>;
  errors: FieldErrors<CustomerFormValues>;
  watch: UseFormWatch<CustomerFormValues>;
  setValue: UseFormSetValue<CustomerFormValues>;
  readOnly?: boolean;
};

export function CustomerFormFields({
  register,
  control,
  errors,
  watch,
  setValue,
  readOnly = false,
}: Props) {
  const type = watch('type');
  const isPj = type === 'PJ';

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600}>
          Identificação
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth error={Boolean(errors.type)} disabled={readOnly}>
          <InputLabel id="customer-type-label">Tipo de pessoa</InputLabel>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="customer-type-label"
                label="Tipo de pessoa"
                onChange={(event) => {
                  field.onChange(event);
                  setValue('document', '');
                }}
              >
                <MenuItem value="PF">Pessoa física</MenuItem>
                <MenuItem value="PJ">Pessoa jurídica</MenuItem>
              </Select>
            )}
          />
          {errors.type ? <FormHelperText>{errors.type.message}</FormHelperText> : null}
        </FormControl>
      </Grid>

      <Grid size={{ xs: 12, sm: 8 }}>
        <TextField
          fullWidth
          label={isPj ? 'Razão social' : 'Nome completo'}
          disabled={readOnly}
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          inputProps={{ 'aria-label': isPj ? 'Razão social' : 'Nome completo' }}
          {...register('name')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label={isPj ? 'Nome fantasia' : 'Nome social / fantasia'}
          disabled={readOnly}
          error={Boolean(errors.tradeName)}
          helperText={errors.tradeName?.message}
          {...register('tradeName')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="document"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label={isPj ? 'CNPJ' : 'CPF'}
              disabled={readOnly}
              error={Boolean(errors.document)}
              helperText={errors.document?.message}
              inputProps={{ 'aria-label': isPj ? 'CNPJ' : 'CPF', inputMode: 'numeric' }}
              onChange={(event) => {
                field.onChange(formatDocument(type, event.target.value));
              }}
            />
          )}
        />
      </Grid>

      {isPj ? (
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            label="Inscrição estadual"
            disabled={readOnly}
            error={Boolean(errors.stateRegistration)}
            helperText={errors.stateRegistration?.message}
            {...register('stateRegistration')}
          />
        </Grid>
      ) : (
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            type="date"
            label="Data de nascimento"
            disabled={readOnly}
            InputLabelProps={{ shrink: true }}
            error={Boolean(errors.birthDate)}
            helperText={errors.birthDate?.message}
            {...register('birthDate')}
          />
        </Grid>
      )}

      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600} mt={1}>
          Contato
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="E-mail"
          type="email"
          disabled={readOnly}
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register('email')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Telefone"
              disabled={readOnly}
              error={Boolean(errors.phone)}
              helperText={errors.phone?.message}
              onChange={(event) => field.onChange(formatPhone(event.target.value))}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Controller
          name="mobile"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Celular"
              disabled={readOnly}
              error={Boolean(errors.mobile)}
              helperText={errors.mobile?.message}
              onChange={(event) => field.onChange(formatPhone(event.target.value))}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600} mt={1}>
          Endereço
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 3 }}>
        <Controller
          name="zipCode"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="CEP"
              disabled={readOnly}
              error={Boolean(errors.zipCode)}
              helperText={errors.zipCode?.message}
              onChange={(event) => field.onChange(formatCep(event.target.value))}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 7 }}>
        <TextField
          fullWidth
          label="Endereço"
          disabled={readOnly}
          error={Boolean(errors.street)}
          helperText={errors.street?.message}
          {...register('street')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 2 }}>
        <TextField
          fullWidth
          label="Número"
          disabled={readOnly}
          error={Boolean(errors.number)}
          helperText={errors.number?.message}
          {...register('number')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Complemento"
          disabled={readOnly}
          error={Boolean(errors.complement)}
          helperText={errors.complement?.message}
          {...register('complement')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Bairro"
          disabled={readOnly}
          error={Boolean(errors.district)}
          helperText={errors.district?.message}
          {...register('district')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 3 }}>
        <TextField
          fullWidth
          label="Cidade"
          disabled={readOnly}
          error={Boolean(errors.city)}
          helperText={errors.city?.message}
          {...register('city')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 1 }}>
        <TextField
          fullWidth
          label="UF"
          disabled={readOnly}
          error={Boolean(errors.state)}
          helperText={errors.state?.message}
          inputProps={{ maxLength: 2, style: { textTransform: 'uppercase' } }}
          {...register('state')}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Observações"
          disabled={readOnly}
          error={Boolean(errors.notes)}
          helperText={errors.notes?.message}
          {...register('notes')}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600} mt={1}>
          Comercial
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth disabled={readOnly}>
          <InputLabel id="customer-classification-label">Classificação</InputLabel>
          <Controller
            name="classification"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="customer-classification-label" label="Classificação">
                <MenuItem value="">Não classificado</MenuItem>
                <MenuItem value="REGULAR">Regular</MenuItem>
                <MenuItem value="VIP">VIP</MenuItem>
                <MenuItem value="WHOLESALE">Atacado</MenuItem>
                <MenuItem value="RESELLER">Revenda</MenuItem>
                <MenuItem value="GOVERNMENT">Governo</MenuItem>
                <MenuItem value="OTHER">Outro</MenuItem>
              </Select>
            )}
          />
        </FormControl>
      </Grid>

      {isPj ? (
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            fullWidth
            label="Inscrição municipal"
            disabled={readOnly}
            error={Boolean(errors.municipalRegistration)}
            helperText={errors.municipalRegistration?.message}
            {...register('municipalRegistration')}
          />
        </Grid>
      ) : null}

      <Grid size={{ xs: 12, sm: 4 }} display="flex" alignItems="center">
        <Controller
          name="allowQuoteWhenBlocked"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(field.value)}
                  disabled={readOnly}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label="Permitir orçamento quando bloqueado"
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          multiline
          minRows={2}
          label="Observações comerciais (uso interno da equipe de vendas)"
          disabled={readOnly}
          error={Boolean(errors.commercialNotes)}
          helperText={errors.commercialNotes?.message}
          {...register('commercialNotes')}
        />
      </Grid>
    </Grid>
  );
}
