import { describe, expect, it } from 'vitest';
import { toProductPayload } from '@/products/productMappers';

describe('productMappers', () => {
  it('envia payload sem calcular preço final nem validar unicidade', () => {
    expect(
      toProductPayload({
        internalCode: ' INT-1 ',
        sku: ' SKU-1 ',
        barcode: '',
        name: 'Produto',
        description: '',
        categoryId: 'cat-1',
        unitOfMeasure: 'UN',
        costPrice: 10,
        salePrice: 20,
        minStock: 5,
        allowNegativeStock: false,
        imageUrl: '  ',
      }),
    ).toEqual({
      internalCode: 'INT-1',
      sku: 'SKU-1',
      barcode: null,
      name: 'Produto',
      description: null,
      categoryId: 'cat-1',
      unitOfMeasure: 'UN',
      costPrice: 10,
      salePrice: 20,
      minStock: 5,
      allowNegativeStock: false,
      imageUrl: null,
      brandId: null,
      manufacturerId: null,
      productLineId: null,
    });
  });
});
