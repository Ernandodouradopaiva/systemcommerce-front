export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';

export type AssignmentType = 'PERMANENT' | 'TEMPORARY' | 'SUPPORT' | 'SUBSTITUTE';

export type AssignmentStatus = 'ACTIVE' | 'ENDED';

export type Employee = {
  id: string;
  organizationId: string;
  organizationCode?: string | null;
  registrationNumber: string;
  name: string;
  socialName?: string | null;
  cpf?: string | null;
  rg?: string | null;
  birthDate?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  admissionDate?: string | null;
  terminationDate?: string | null;
  jobTitle?: string | null;
  status: EmployeeStatus;
  userId?: string | null;
  userLogin?: string | null;
  canSell?: boolean;
  notes?: string | null;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type EmployeeAssignment = {
  id: string;
  employeeId: string;
  storeId: string;
  storeCode?: string | null;
  storeName?: string | null;
  assignmentType: AssignmentType;
  startDate: string;
  endDate?: string | null;
  primaryAssignment?: boolean;
  storeRole?: string | null;
  status: AssignmentStatus;
  notes?: string | null;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type EmployeeActingStore = {
  storeId: string;
  storeCode?: string | null;
  storeName?: string | null;
  primary?: boolean;
  storeRole?: string | null;
  assignmentId?: string;
};

export type EmployeeListParams = {
  page?: number;
  size?: number;
  organizationId?: string;
  storeId?: string;
  jobTitle?: string;
  status?: EmployeeStatus | '';
  search?: string;
};

export type EmployeeCreatePayload = {
  organizationId?: string;
  registrationNumber: string;
  name: string;
  socialName?: string;
  cpf?: string;
  rg?: string;
  birthDate?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  admissionDate?: string;
  terminationDate?: string;
  jobTitle?: string;
  status?: EmployeeStatus;
  canSell?: boolean;
  notes?: string;
  userId?: string;
};

export type EmployeeUpdatePayload = Omit<EmployeeCreatePayload, 'organizationId' | 'userId'>;

export type EmployeeLinkUserPayload = {
  userId: string;
};

export type EmployeeAssignmentCreatePayload = {
  storeId: string;
  assignmentType: AssignmentType;
  startDate: string;
  endDate?: string;
  primaryAssignment?: boolean;
  storeRole?: string;
  notes?: string;
};

export type EmployeeAssignmentUpdatePayload = EmployeeAssignmentCreatePayload;

export type EmployeeAssignmentEndPayload = {
  endDate: string;
  notes?: string;
};

export function employeeStatusLabel(status: EmployeeStatus | string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Ativo';
    case 'INACTIVE':
      return 'Inativo';
    case 'ON_LEAVE':
      return 'Afastado';
    case 'TERMINATED':
      return 'Desligado';
    default:
      return status;
  }
}

export function employeeStatusColor(
  status: EmployeeStatus,
): 'success' | 'default' | 'warning' | 'error' {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'ON_LEAVE':
      return 'warning';
    case 'TERMINATED':
      return 'error';
    default:
      return 'default';
  }
}

export function assignmentTypeLabel(type: AssignmentType | string): string {
  switch (type) {
    case 'PERMANENT':
      return 'Permanente';
    case 'TEMPORARY':
      return 'Temporária';
    case 'SUPPORT':
      return 'Apoio';
    case 'SUBSTITUTE':
      return 'Substituição';
    default:
      return type;
  }
}

export function assignmentStatusLabel(status: AssignmentStatus | string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Vigente';
    case 'ENDED':
      return 'Encerrada';
    default:
      return status;
  }
}
