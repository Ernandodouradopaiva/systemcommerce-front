import { ErrorPage } from '@/components/ErrorPage';

export function ForbiddenPage() {
  return (
    <ErrorPage
      code="403"
      title="Acesso negado"
      description="Você não possui permissão para acessar este recurso. A autorização é validada pela API."
      actionTo="/dashboard"
      actionLabel="Voltar ao dashboard"
    />
  );
}
