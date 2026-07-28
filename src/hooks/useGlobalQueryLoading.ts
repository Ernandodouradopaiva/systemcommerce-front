import { useIsFetching, useIsMutating } from '@tanstack/react-query';

export function useGlobalQueryLoading(): boolean {
  const fetching = useIsFetching();
  const mutating = useIsMutating();
  return fetching + mutating > 0;
}
