import type { Product, ProductPayload } from '@/products/types';
import type { ProductFormValues } from '@/products/productFormSchema';
import { emptyProductForm } from '@/products/productFormSchema';
import { blankToNull } from '@/utils/masks';

export function toProductPayload(values: ProductFormValues): ProductPayload {
  return {
    internalCode: values.internalCode.trim(),
    sku: values.sku.trim(),
    barcode: blankToNull(values.barcode),
    name: values.name.trim(),
    description: blankToNull(values.description),
    categoryId: values.categoryId,
    unitOfMeasure: values.unitOfMeasure.trim(),
    costPrice: values.costPrice,
    salePrice: values.salePrice,
    minStock: values.minStock,
    allowNegativeStock: values.allowNegativeStock,
    imageUrl: blankToNull(values.imageUrl),
    brandId: blankToNull(values.brandId),
    manufacturerId: blankToNull(values.manufacturerId),
    productLineId: blankToNull(values.productLineId),
  };
}

export function productToFormValues(product: Product): ProductFormValues {
  return {
    ...emptyProductForm,
    internalCode: product.internalCode,
    sku: product.sku,
    barcode: product.barcode ?? '',
    name: product.name,
    description: product.description ?? '',
    categoryId: product.categoryId ?? '',
    unitOfMeasure: product.unitOfMeasure,
    costPrice: product.costPrice,
    salePrice: product.salePrice,
    minStock: product.minStock,
    allowNegativeStock: product.allowNegativeStock,
    imageUrl: product.imageUrl ?? '',
    brandId: product.brandId ?? '',
    manufacturerId: product.manufacturerId ?? '',
    productLineId: product.productLineId ?? '',
  };
}
