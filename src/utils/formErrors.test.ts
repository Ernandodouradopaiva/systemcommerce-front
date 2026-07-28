import { describe, expect, it } from 'vitest';
import type { UseFormSetError } from 'react-hook-form';
import { applyApiFieldErrors } from '@/utils/formErrors';
import { ApiClientError } from '@/utils/errors';

describe('applyApiFieldErrors', () => {
  it('mapeia detalhes da API para campos do formulário', () => {
    const calls: Array<{ field: string; message: string }> = [];
    const setError = ((field, error) => {
      calls.push({ field: String(field), message: String(error.message) });
    }) as UseFormSetError<{ email: string; document: string }>;

    const message = applyApiFieldErrors(
      new ApiClientError({
        timestamp: '2026-01-01T00:00:00Z',
        status: 400,
        error: 'Bad Request',
        code: 'VALIDATION_ERROR',
        message: 'Erro de validação',
        path: '/api/v1/customers',
        details: [
          { field: 'email', message: 'e-mail inválido' },
          { field: 'document', message: 'CPF inválido' },
        ],
      }),
      setError,
    );

    expect(message).toBe('Erro de validação');
    expect(calls).toEqual([
      { field: 'email', message: 'e-mail inválido' },
      { field: 'document', message: 'CPF inválido' },
    ]);
  });
});
