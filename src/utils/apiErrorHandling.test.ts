import { describe, expect, it } from 'vitest';
import { resolveDomainErrorMessage } from '@/utils/domainErrors';
import { ApiClientError } from '@/utils/errors';

function apiError(status: number, code: string, message: string) {
  return new ApiClientError({
    timestamp: '2026-01-01T00:00:00Z',
    status,
    error: 'Error',
    code,
    message,
    path: '/api/v1/test',
  });
}

describe('tratamento de erros da API', () => {
  it('mapeia 401 para sessão', () => {
    expect(resolveDomainErrorMessage(apiError(401, 'UNAUTHENTICATED', ''))).toMatch(
      /sessão|autentic/i,
    );
  });

  it('mapeia 403 para acesso negado', () => {
    expect(resolveDomainErrorMessage(apiError(403, 'FORBIDDEN', 'Forbidden'))).toMatch(
      /acesso negado/i,
    );
  });

  it('preserva mensagem de regra de negócio (422)', () => {
    expect(
      resolveDomainErrorMessage(
        apiError(422, 'BUSINESS_RULE', 'Estoque insuficiente para a operação'),
      ),
    ).toBe('Estoque insuficiente para a operação');
  });

  it('trata 409 de concorrência sem mensagem', () => {
    expect(resolveDomainErrorMessage(apiError(409, 'CONFLICT', ''))).toMatch(/concorrência/i);
  });

  it('propaga mensagem de 404 da API', () => {
    expect(resolveDomainErrorMessage(apiError(404, 'NOT_FOUND', 'Recurso não encontrado'))).toBe(
      'Recurso não encontrado',
    );
  });

  it('propaga mensagem de 500 da API', () => {
    expect(
      resolveDomainErrorMessage(apiError(500, 'INTERNAL_ERROR', 'Falha interna do servidor')),
    ).toBe('Falha interna do servidor');
  });
});
