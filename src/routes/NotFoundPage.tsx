import { ErrorPage } from '@/components/ErrorPage';

export function NotFoundPage() {
  return (
    <ErrorPage
      code="404"
      title="Página não encontrada"
      description="O endereço solicitado não existe ou foi movido."
      actionTo="/dashboard"
      actionLabel="Voltar ao dashboard"
    />
  );
}
