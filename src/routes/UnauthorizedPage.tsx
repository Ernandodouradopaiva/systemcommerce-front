import { ErrorPage } from '@/components/ErrorPage';

export function UnauthorizedPage() {
  return (
    <ErrorPage
      code="401"
      title="Não autenticado"
      description="Sua sessão expirou ou você não está autenticado. Faça login novamente."
      actionTo="/login"
      actionLabel="Ir para o login"
    />
  );
}
