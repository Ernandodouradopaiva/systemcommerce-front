import type {
  Employee,
  EmployeeAssignment,
  EmployeeAssignmentCreatePayload,
  EmployeeAssignmentEndPayload,
  EmployeeAssignmentUpdatePayload,
  EmployeeActingStore,
  EmployeeCreatePayload,
  EmployeeLinkUserPayload,
  EmployeeListParams,
  EmployeeUpdatePayload,
} from '@/employees/types';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export const employeesApi = {
  list(params: EmployeeListParams = {}) {
    return http.get<PageResponse<Employee>>('/api/v1/employees', {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        organizationId: params.organizationId || undefined,
        storeId: params.storeId || undefined,
        jobTitle: params.jobTitle || undefined,
        status: params.status || undefined,
        search: params.search || undefined,
      },
    });
  },

  getById(id: string) {
    return http.get<ApiResponse<Employee>>(`/api/v1/employees/${id}`);
  },

  create(payload: EmployeeCreatePayload) {
    return http.post<ApiResponse<Employee>>('/api/v1/employees', payload);
  },

  update(id: string, payload: EmployeeUpdatePayload) {
    return http.put<ApiResponse<Employee>>(`/api/v1/employees/${id}`, payload);
  },

  linkUser(id: string, payload: EmployeeLinkUserPayload) {
    return http.post<ApiResponse<Employee>>(`/api/v1/employees/${id}/link-user`, payload);
  },

  listAssignments(id: string) {
    return http.get<ApiResponse<EmployeeAssignment[]>>(`/api/v1/employees/${id}/assignments`);
  },

  getPrimaryStore(id: string) {
    return http.get<ApiResponse<EmployeeAssignment>>(`/api/v1/employees/${id}/primary-store`);
  },

  listActingStores(id: string) {
    return http.get<ApiResponse<EmployeeActingStore[]>>(`/api/v1/employees/${id}/stores`);
  },

  createAssignment(id: string, payload: EmployeeAssignmentCreatePayload) {
    return http.post<ApiResponse<EmployeeAssignment>>(
      `/api/v1/employees/${id}/assignments`,
      payload,
    );
  },

  updateAssignment(id: string, assignmentId: string, payload: EmployeeAssignmentUpdatePayload) {
    return http.put<ApiResponse<EmployeeAssignment>>(
      `/api/v1/employees/${id}/assignments/${assignmentId}`,
      payload,
    );
  },

  endAssignment(id: string, assignmentId: string, payload: EmployeeAssignmentEndPayload) {
    return http.patch<ApiResponse<EmployeeAssignment>>(
      `/api/v1/employees/${id}/assignments/${assignmentId}/end`,
      payload,
    );
  },
};
