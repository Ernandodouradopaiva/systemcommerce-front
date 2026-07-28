import { describe, expect, it } from 'vitest';
import { createCorrelationId } from '@/utils/id';
import { ApiClientError, toApiErrorResponse } from '@/utils/errors';

describe('utils', () => {
  it('gera correlation id', () => {
    const id = createCorrelationId();
    expect(id).toBeTruthy();
    expect(id.length).toBeGreaterThan(8);
  });

  it('converte ApiClientError para envelope', () => {
    const error = new ApiClientError({
      timestamp: '2026-07-18T00:00:00Z',
      status: 403,
      error: 'Forbidden',
      code: 'ACCESS_DENIED',
      message: 'Acesso negado',
      path: '/api/v1/users',
    });

    const payload = toApiErrorResponse(error);
    expect(payload.code).toBe('ACCESS_DENIED');
    expect(payload.status).toBe(403);
  });
});
