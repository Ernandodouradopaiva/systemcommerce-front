export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';

export type User = {
  id: string;
  name: string;
  email: string;
  login: string;
  status: UserStatus;
  active: boolean;
  failedLoginAttempts: number;
  lastLoginAt: string | null;
  lockedUntil: string | null;
  roles: string[];
  permissions: string[];
  createdAt: string;
  updatedAt: string;
};

export type UserListParams = {
  page?: number;
  size?: number;
  search?: string;
};

export type UserCreatePayload = {
  name: string;
  email: string;
  login: string;
  password: string;
  roleCodes: string[];
};

export type UserUpdatePayload = {
  name: string;
  email: string;
  login: string;
  /** Omitido = mantém grupos atuais (geridos na aba Grupos). */
  roleCodes?: string[];
};

export type RoleSummary = {
  id: string;
  code: string;
  name: string;
  description: string | null;
};

export function userStatusLabel(status: UserStatus | string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Ativo';
    case 'INACTIVE':
      return 'Inativo';
    case 'BLOCKED':
      return 'Bloqueado';
    default:
      return status;
  }
}

export function userStatusColor(
  status: UserStatus,
): 'success' | 'default' | 'error' {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'BLOCKED':
      return 'error';
    default:
      return 'default';
  }
}
