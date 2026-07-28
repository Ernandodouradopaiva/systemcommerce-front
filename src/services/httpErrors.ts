import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/api';
import { ApiClientError } from '@/utils/errors';
import { isRecord } from '@/utils/id';

export function parseApiError(error: AxiosError): ApiClientError {
  const data = error.response?.data;
  if (isRecord(data) && typeof data.message === 'string' && typeof data.code === 'string') {
    return new ApiClientError(data as ApiErrorResponse);
  }

  // Sem response = rede/DNS/timeout/API fora do ar
  if (!error.response) {
    const timedOut = error.code === 'ECONNABORTED' || /timeout/i.test(error.message ?? '');
    return new ApiClientError({
      timestamp: new Date().toISOString(),
      status: 503,
      error: 'Service Unavailable',
      code: timedOut ? 'API_TIMEOUT' : 'API_UNAVAILABLE',
      message: timedOut
        ? 'A API demorou para responder. Tente novamente em instantes.'
        : 'API indisponível ou sem conexão. Verifique a rede e se o serviço está no ar.',
      path: error.config?.url ?? '/',
    });
  }

  const status = error.response.status;
  const code =
    status === 401 ? 'UNAUTHENTICATED' : status === 403 ? 'ACCESS_DENIED' : 'INTERNAL_ERROR';

  return new ApiClientError({
    timestamp: new Date().toISOString(),
    status,
    error: error.response.statusText ?? 'Error',
    code,
    message:
      status === 401
        ? 'Sessão expirada ou não autenticado'
        : status === 403
          ? 'Acesso negado'
          : 'Falha na comunicação com a API',
    path: error.config?.url ?? '/',
  });
}
