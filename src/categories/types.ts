export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export type Category = {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  parentName: string | null;
  status: CategoryStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CategoryPayload = {
  name: string;
  description?: string | null;
  parentId?: string | null;
};

export type CategoryListParams = {
  page?: number;
  size?: number;
  name?: string;
  status?: CategoryStatus | '';
  parentId?: string;
  search?: string;
};
