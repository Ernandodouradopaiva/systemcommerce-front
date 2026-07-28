import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiClientError } from '@/utils/errors';

export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string | null {
  if (!(error instanceof ApiClientError)) {
    return error instanceof Error ? error.message : 'Falha inesperada';
  }

  if (error.details?.length) {
    for (const detail of error.details) {
      if (detail.field) {
        setError(detail.field as Path<T>, { type: 'server', message: detail.message });
      }
    }
  }

  return error.message;
}
