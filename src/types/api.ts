export type ApiResponse<T> = {
  data: T;
  timestamp: string;
  correlationId?: string;
};

export type PageInfo = {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type PageResponse<T> = {
  data: T[];
  page: PageInfo;
  timestamp: string;
  correlationId?: string;
};

export type FieldErrorDetail = {
  field?: string;
  message: string;
  rejectedValue?: unknown;
};

export type ApiErrorResponse = {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  correlationId?: string;
  details?: FieldErrorDetail[];
};

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  login: string;
  roles: string[];
  permissions: string[];
};

export type AuthTokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
  user: AuthenticatedUser;
};
