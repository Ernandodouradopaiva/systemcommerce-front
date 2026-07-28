import {
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import type { CategoryFormValues } from '@/categories/categoryFormSchema';
import type { Category } from '@/categories/types';

type Props = {
  register: UseFormRegister<CategoryFormValues>;
  control: Control<CategoryFormValues>;
  errors: FieldErrors<CategoryFormValues>;
  parentOptions: Category[];
  excludeId?: string;
};

export function CategoryFormFields({
  register,
  control,
  errors,
  parentOptions,
  excludeId,
}: Props) {
  const options = parentOptions.filter((item) => item.id !== excludeId);

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="Nome"
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          inputProps={{ 'aria-label': 'Nome da categoria' }}
          {...register('name')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <FormControl fullWidth error={Boolean(errors.parentId)}>
          <InputLabel id="category-parent-label">Categoria pai</InputLabel>
          <Controller
            name="parentId"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="category-parent-label"
                label="Categoria pai"
                inputProps={{ 'aria-label': 'Categoria pai' }}
              >
                <MenuItem value="">Nenhuma (raiz)</MenuItem>
                {options.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.parentName ? `${option.parentName} › ${option.name}` : option.name}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
          {errors.parentId ? <FormHelperText>{errors.parentId.message}</FormHelperText> : null}
        </FormControl>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Descrição"
          error={Boolean(errors.description)}
          helperText={errors.description?.message}
          {...register('description')}
        />
      </Grid>
    </Grid>
  );
}
