import { describe, expect, it } from 'vitest';
import { resolveDomainErrorMessage } from '@/utils/domainErrors';
import { ApiClientError } from '@/utils/errors';

describe('resolveDomainErrorMessage', () => {
  it('mapeia 403 para acesso negado', () => {
    const error = new ApiClientError({
      timestamp: '2026-01-01T00:00:00Z',
      status: 403,
      error: 'Forbidden',
      code: 'FORBIDDEN',
      message: 'Forbidden',
      path: '/',
    });
    expect(resolveDomainErrorMessage(error)).toMatch(/acesso negado/i);
  });

  it('preserva mensagem de negócio da API', () => {
    const error = new ApiClientError({
      timestamp: '2026-01-01T00:00:00Z',
      status: 422,
      error: 'Unprocessable',
      code: 'BUSINESS_RULE',
      message: 'Cliente inativo não pode ser usado em venda',
      path: '/',
    });
    expect(resolveDomainErrorMessage(error)).toBe(
      'Cliente inativo não pode ser usado em venda',
    );
  });

  it('trata conflito de concorrência', () => {
    const error = new ApiClientError({
      timestamp: '2026-01-01T00:00:00Z',
      status: 409,
      error: 'Conflict',
      code: 'CONFLICT',
      message: '',
      path: '/',
    });
    expect(resolveDomainErrorMessage(error)).toMatch(/concorrência/i);
  });
});
