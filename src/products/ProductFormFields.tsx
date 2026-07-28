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
import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import type { Brand } from '@/brands/types';
import type { Category } from '@/categories/types';
import type { Manufacturer } from '@/manufacturers/types';
import type { ProductLine } from '@/productLines/types';
import type { ProductFormValues } from '@/products/productFormSchema';

type Props = {
  register: UseFormRegister<ProductFormValues>;
  control: Control<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
  categories: Category[];
  brands?: Brand[];
  manufacturers?: Manufacturer[];
  productLines?: ProductLine[];
};

export function ProductFormFields({
  register,
  control,
  errors,
  categories,
  brands = [],
  manufacturers = [],
  productLines = [],
}: Props) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600}>
          Identificação
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Código interno"
          error={Boolean(errors.internalCode)}
          helperText={errors.internalCode?.message}
          inputProps={{ 'aria-label': 'Código interno' }}
          {...register('internalCode')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="SKU"
          error={Boolean(errors.sku)}
          helperText={errors.sku?.message ?? 'Unicidade validada pela API'}
          inputProps={{ 'aria-label': 'SKU' }}
          {...register('sku')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Código de barras"
          error={Boolean(errors.barcode)}
          helperText={errors.barcode?.message}
          {...register('barcode')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 8 }}>
        <TextField
          fullWidth
          label="Nome"
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          inputProps={{ 'aria-label': 'Nome do produto' }}
          {...register('name')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth error={Boolean(errors.categoryId)}>
          <InputLabel id="product-category-label">Categoria</InputLabel>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="product-category-label"
                label="Categoria"
                inputProps={{ 'aria-label': 'Categoria' }}
              >
                <MenuItem value="">Selecione</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.parentName
                      ? `${category.parentName} › ${category.name}`
                      : category.name}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
          {errors.categoryId ? <FormHelperText>{errors.categoryId.message}</FormHelperText> : null}
        </FormControl>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          multiline
          minRows={2}
          label="Descrição"
          error={Boolean(errors.description)}
          helperText={errors.description?.message}
          {...register('description')}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600} mt={1}>
          Marca, fabricante e linha
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth>
          <InputLabel id="product-brand-label">Marca</InputLabel>
          <Controller
            name="brandId"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="product-brand-label" label="Marca">
                <MenuItem value="">Sem marca</MenuItem>
                {brands.map((brand) => (
                  <MenuItem key={brand.id} value={brand.id}>
                    {brand.name}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth>
          <InputLabel id="product-manufacturer-label">Fabricante</InputLabel>
          <Controller
            name="manufacturerId"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="product-manufacturer-label" label="Fabricante">
                <MenuItem value="">Sem fabricante</MenuItem>
                {manufacturers.map((manufacturer) => (
                  <MenuItem key={manufacturer.id} value={manufacturer.id}>
                    {manufacturer.name}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl fullWidth>
          <InputLabel id="product-line-label">Linha de produto</InputLabel>
          <Controller
            name="productLineId"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="product-line-label" label="Linha de produto">
                <MenuItem value="">Sem linha</MenuItem>
                {productLines.map((line) => (
                  <MenuItem key={line.id} value={line.id}>
                    {line.name}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </Grid>

      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" fontWeight={600} mt={1}>
          Comercial e estoque
        </Typography>
      </Grid>

      <Grid size={{ xs: 12, sm: 3 }}>
        <TextField
          fullWidth
          label="Unidade"
          error={Boolean(errors.unitOfMeasure)}
          helperText={errors.unitOfMeasure?.message}
          {...register('unitOfMeasure')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <TextField
          fullWidth
          type="number"
          label="Preço de custo"
          inputProps={{ min: 0, step: '0.01' }}
          error={Boolean(errors.costPrice)}
          helperText={errors.costPrice?.message}
          {...register('costPrice')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <TextField
          fullWidth
          type="number"
          label="Preço de venda"
          inputProps={{ min: 0, step: '0.01', 'aria-label': 'Preço de venda' }}
          error={Boolean(errors.salePrice)}
          helperText={errors.salePrice?.message}
          {...register('salePrice')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <TextField
          fullWidth
          type="number"
          label="Estoque mínimo"
          inputProps={{ min: 0, step: '0.001' }}
          error={Boolean(errors.minStock)}
          helperText={errors.minStock?.message}
          {...register('minStock')}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          label="URL da imagem"
          error={Boolean(errors.imageUrl)}
          helperText={errors.imageUrl?.message}
          {...register('imageUrl')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="allowNegativeStock"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Checkbox
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label="Permite estoque negativo"
            />
          )}
        />
      </Grid>
    </Grid>
  );
}
