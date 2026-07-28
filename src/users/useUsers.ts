import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserCreatePayload, UserListParams, UserUpdatePayload } from '@/users/types';
import { usersApi } from '@/users/usersApi';

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  roles: () => [...userKeys.all, 'roles'] as const,
};

export function useUsersQuery(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: async () => {
      const response = await usersApi.list(params);
      return response.data;
    },
  });
}

export function useRolesQuery(enabled = true) {
  return useQuery({
    queryKey: userKeys.roles(),
    enabled,
    queryFn: async () => {
      const response = await usersApi.listRoles();
      return response.data.data;
    },
  });
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UserCreatePayload) => usersApi.create(payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UserUpdatePayload }) =>
      usersApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (user, { id }) => {
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.setQueryData(userKeys.detail(id), user);
    },
  });
}

function invalidateUsers(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
}

export function useActivateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.activate(id).then((r) => r.data.data),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useDeactivateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.deactivate(id).then((r) => r.data.data),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useBlockUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.block(id).then((r) => r.data.data),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useUnblockUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.unblock(id).then((r) => r.data.data),
    onSuccess: () => invalidateUsers(queryClient),
  });
}
