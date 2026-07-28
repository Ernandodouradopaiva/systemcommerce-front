import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';
import { parseApiError } from '@/services/httpErrors';
import { ApiClientError } from '@/utils/errors';

function axiosError(status: number, data?: unknown): AxiosError {
  const config = { url: '/api/v1/demo' } as InternalAxiosRequestConfig;
  const response = {
    status,
    statusText: 'Error',
    data,
    headers: {},
    config,
  } as AxiosResponse;
  const error = new AxiosError('fail', String(status), config, null, response);
  return error;
}

describe('parseApiError', () => {
  it('preserva payload estruturado da API', () => {
    const err = parseApiError(
      axiosError(422, {
        timestamp: '2026-01-01T00:00:00Z',
        status: 422,
        error: 'Unprocessable',
        code: 'BUSINESS_RULE_VIOLATION',
        message: 'Estoque insuficiente',
        path: '/api/v1/sales/1/confirm',
      }),
    );
    expect(err).toBeInstanceOf(ApiClientError);
    expect(err.code).toBe('BUSINESS_RULE_VIOLATION');
    expect(err.message).toContain('Estoque insuficiente');
  });

  it('mapeia 401 e 403 sem body tipado', () => {
    expect(parseApiError(axiosError(401)).code).toBe('UNAUTHENTICATED');
    expect(parseApiError(axiosError(403)).code).toBe('ACCESS_DENIED');
  });

  it('trata indisponibilidade da API (sem response)', () => {
    const config = { url: '/api/v1/health' } as InternalAxiosRequestConfig;
    const networkError = new AxiosError('Network Error', 'ERR_NETWORK', config);
    const parsed = parseApiError(networkError);
    expect(parsed.code).toBe('API_UNAVAILABLE');
    expect(parsed.status).toBe(503);
    expect(parsed.message).toMatch(/indisponível/i);
  });
});
