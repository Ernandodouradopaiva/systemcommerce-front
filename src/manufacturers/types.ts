export type ManufacturerStatus = 'ACTIVE' | 'INACTIVE';

export type Manufacturer = {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  countryCode: string | null;
  website: string | null;
  logoUrl: string | null;
  status: ManufacturerStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ManufacturerPayload = {
  code: string;
  name: string;
  description?: string | null;
  countryCode?: string | null;
  website?: string | null;
  logoUrl?: string | null;
};

export type ManufacturerListParams = {
  page?: number;
  size?: number;
  status?: ManufacturerStatus | '';
  search?: string;
};
