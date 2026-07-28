export type BrandStatus = 'ACTIVE' | 'INACTIVE';

export type Brand = {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  countryCode: string | null;
  website: string | null;
  logoUrl: string | null;
  status: BrandStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BrandPayload = {
  code: string;
  name: string;
  description?: string | null;
  countryCode?: string | null;
  website?: string | null;
  logoUrl?: string | null;
};

export type BrandListParams = {
  page?: number;
  size?: number;
  status?: BrandStatus | '';
  search?: string;
};
