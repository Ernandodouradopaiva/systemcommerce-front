import { ApiClientError } from '@/utils/errors';

/**
 * Mensagens amigáveis sem reimplementar regras — apenas interpreta resposta da API.
 */
export function resolveDomainErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'API_UNAVAILABLE' || error.code === 'API_TIMEOUT') {
      return error.message;
    }
    if (error.code === 'STORE_ACCESS_DENIED') {
      return 'Acesso à loja negado ou expirado. Selecione outra loja autorizada.';
    }
    if (error.code === 'STORE_INACTIVE') {
      return 'A loja selecionada está inativa. Selecione outra loja.';
    }
    if (error.code === 'STORE_CONTEXT_INVALID' || error.code === 'STORE_CONTEXT_REQUIRED') {
      return 'Contexto de loja inválido ou obrigatório. Selecione uma loja para continuar.';
    }
    if (error.status === 403) {
      return 'Acesso negado. Você não tem permissão para esta operação.';
    }
    if (error.status === 401) {
      return 'Sessão expirada ou não autenticada. Faça login novamente.';
    }
    if (error.status === 409) {
      return (
        error.message ||
        'Conflito de concorrência. Atualize os dados e tente novamente.'
      );
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
