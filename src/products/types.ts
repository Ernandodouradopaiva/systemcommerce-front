export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export type Product = {
  id: string;
  internalCode: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  categoryId: string | null;
  categoryName: string | null;
  unitOfMeasure: string;
  costPrice: number;
  salePrice: number;
  minStock: number;
  currentStock: number;
  stockBelowMinimum: boolean;
  allowNegativeStock: boolean;
  status: ProductStatus;
  active: boolean;
  imageUrl: string | null;
  brandId?: string | null;
  brandName?: string | null;
  manufacturerId?: string | null;
  manufacturerName?: string | null;
  productLineId?: string | null;
  productLineName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProductPayload = {
  internalCode: string;
  sku: string;
  barcode?: string | null;
  name: string;
  description?: string | null;
  categoryId: string;
  unitOfMeasure: string;
  costPrice: number;
  salePrice: number;
  minStock: number;
  allowNegativeStock?: boolean;
  imageUrl?: string | null;
  brandId?: string | null;
  manufacturerId?: string | null;
  productLineId?: string | null;
};

export type ProductListParams = {
  page?: number;
  size?: number;
  name?: string;
  sku?: string;
  barcode?: string;
  categoryId?: string;
  brandId?: string;
  manufacturerId?: string;
  productLineId?: string;
  status?: ProductStatus | '';
  search?: string;
};
