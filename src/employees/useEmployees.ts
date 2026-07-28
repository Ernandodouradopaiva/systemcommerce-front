import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeesApi } from '@/employees/employeesApi';
import type {
  EmployeeAssignmentCreatePayload,
  EmployeeAssignmentEndPayload,
  EmployeeAssignmentUpdatePayload,
  EmployeeCreatePayload,
  EmployeeLinkUserPayload,
  EmployeeListParams,
  EmployeeUpdatePayload,
} from '@/employees/types';

export const employeeKeys = {
  all: ['employees'] as const,
  lists: (storeId: string | null) => [...employeeKeys.all, storeId] as const,
  list: (storeId: string | null, params: EmployeeListParams) =>
    [...employeeKeys.lists(storeId), params] as const,
  details: (storeId: string | null) => [...employeeKeys.all, storeId, 'detail'] as const,
  detail: (storeId: string | null, id: string) => [...employeeKeys.details(storeId), id] as const,
  assignments: (storeId: string | null, id: string) =>
    [...employeeKeys.detail(storeId, id), 'assignments'] as const,
  actingStores: (storeId: string | null, id: string) =>
    [...employeeKeys.detail(storeId, id), 'acting-stores'] as const,
};

export function useEmployeesQuery(storeId: string | null, params: EmployeeListParams) {
  return useQuery({
    queryKey: employeeKeys.list(storeId, params),
    queryFn: async () => {
      const response = await employeesApi.list({
        ...params,
        storeId: params.storeId ?? storeId ?? undefined,
      });
      return response.data;
    },
  });
}

export function useEmployeeQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await employeesApi.getById(id!);
      return response.data.data;
    },
  });
}

export function useEmployeeAssignmentsQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.assignments(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await employeesApi.listAssignments(id!);
      return response.data.data;
    },
  });
}

export function useEmployeeActingStoresQuery(storeId: string | null, id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.actingStores(storeId, id ?? ''),
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await employeesApi.listActingStores(id!);
      return response.data.data;
    },
  });
}

export function useCreateEmployeeMutation(storeId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeCreatePayload) =>
      employeesApi.create(payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: employeeKeys.lists(storeId) });
    },
  });
}

export function useUpdateEmployeeMutation(storeId: string | null, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeUpdatePayload) =>
      employeesApi.update(id, payload).then((r) => r.data.data),
    onSuccess: (employee) => {
      void queryClient.invalidateQueries({ queryKey: employeeKeys.lists(storeId) });
      queryClient.setQueryData(employeeKeys.detail(storeId, id), employee);
    },
  });
}

export function useLinkEmployeeUserMutation(storeId: string | null, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeLinkUserPayload) =>
      employeesApi.linkUser(id, payload).then((r) => r.data.data),
    onSuccess: (employee) => {
      queryClient.setQueryData(employeeKeys.detail(storeId, id), employee);
    },
  });
}

export function useCreateEmployeeAssignmentMutation(storeId: string | null, employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeAssignmentCreatePayload) =>
      employeesApi.createAssignment(employeeId, payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.assignments(storeId, employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.actingStores(storeId, employeeId),
      });
      void queryClient.invalidateQueries({ queryKey: employeeKeys.lists(storeId) });
    },
  });
}

export function useUpdateEmployeeAssignmentMutation(
  storeId: string | null,
  employeeId: string,
  assignmentId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeAssignmentUpdatePayload) =>
      employeesApi.updateAssignment(employeeId, assignmentId, payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.assignments(storeId, employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.actingStores(storeId, employeeId),
      });
    },
  });
}

export function useEndEmployeeAssignmentMutation(
  storeId: string | null,
  employeeId: string,
  assignmentId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmployeeAssignmentEndPayload) =>
      employeesApi.endAssignment(employeeId, assignmentId, payload).then((r) => r.data.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.assignments(storeId, employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.actingStores(storeId, employeeId),
      });
      void queryClient.invalidateQueries({ queryKey: employeeKeys.lists(storeId) });
    },
  });
}
