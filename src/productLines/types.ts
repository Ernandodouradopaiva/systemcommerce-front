export type ProductLineStatus = 'ACTIVE' | 'INACTIVE';

export type ProductLine = {
  id: string;
  organizationId: string;
  brandId: string | null;
  brandName: string | null;
  code: string;
  name: string;
  description: string | null;
  status: ProductLineStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProductLinePayload = {
  brandId?: string | null;
  code: string;
  name: string;
  description?: string | null;
};

export type ProductLineListParams = {
  page?: number;
  size?: number;
  brandId?: string;
  status?: ProductLineStatus | '';
  search?: string;
};
