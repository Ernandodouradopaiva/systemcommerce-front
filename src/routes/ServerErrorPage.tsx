import { ErrorPage } from '@/components/ErrorPage';

export function ServerErrorPage() {
  return (
    <ErrorPage
      code="500"
      title="Erro interno"
      description="Algo deu errado ao processar sua solicitação. Tente novamente em instantes."
      actionTo="/dashboard"
      actionLabel="Tentar novamente"
    />
  );
}
