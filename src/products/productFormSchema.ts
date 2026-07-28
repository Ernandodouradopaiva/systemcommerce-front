import { z } from 'zod';

const optionalText = z.string().optional().or(z.literal(''));

const nonNegativeNumber = z.coerce
  .number({ invalid_type_error: 'Informe um número válido' })
  .min(0, 'Valor não pode ser negativo');

export const productFormSchema = z.object({
  internalCode: z.string().min(1, 'Informe o código interno').max(60),
  sku: z.string().min(1, 'Informe o SKU').max(60),
  barcode: optionalText,
  name: z.string().min(1, 'Informe o nome').max(200),
  description: optionalText,
  categoryId: z.string().min(1, 'Selecione a categoria'),
  unitOfMeasure: z.string().min(1, 'Informe a unidade').max(20),
  costPrice: nonNegativeNumber,
  salePrice: nonNegativeNumber,
  minStock: nonNegativeNumber,
  allowNegativeStock: z.boolean(),
  imageUrl: optionalText,
  brandId: optionalText,
  manufacturerId: optionalText,
  productLineId: optionalText,
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const emptyProductForm: ProductFormValues = {
  internalCode: '',
  sku: '',
  barcode: '',
  name: '',
  description: '',
  categoryId: '',
  unitOfMeasure: 'UN',
  costPrice: 0,
  salePrice: 0,
  minStock: 0,
  allowNegativeStock: false,
  imageUrl: '',
  brandId: '',
  manufacturerId: '',
  productLineId: '',
};
