import type { ApiErrorResponse } from '@/types/api';
import { isRecord } from '@/utils/id';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly path?: string;
  readonly correlationId?: string;
  readonly details?: ApiErrorResponse['details'];

  constructor(payload: ApiErrorResponse) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.status = payload.status;
    this.code = payload.code;
    this.path = payload.path;
    this.correlationId = payload.correlationId;
    this.details = payload.details;
  }
}

export function toApiErrorResponse(error: unknown, fallbackPath = '/'): ApiErrorResponse {
  if (error instanceof ApiClientError) {
    return {
      timestamp: new Date().toISOString(),
      status: error.status,
      error: error.code,
      code: error.code,
      message: error.message,
      path: error.path ?? fallbackPath,
      correlationId: error.correlationId,
      details: error.details,
    };
  }

  if (isRecord(error) && typeof error.message === 'string') {
    return {
      timestamp: new Date().toISOString(),
      status: typeof error.status === 'number' ? error.status : 500,
      error: 'Error',
      code: typeof error.code === 'string' ? error.code : 'INTERNAL_ERROR',
      message: error.message,
      path: fallbackPath,
    };
  }

  return {
    timestamp: new Date().toISOString(),
    status: 500,
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
    message: 'Ocorreu um erro inesperado. Tente novamente.',
    path: fallbackPath,
  };
}
