import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

export type AccessGroup = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  groupType: string;
  defaultScope: string;
  systemGroup: boolean;
  defaultGroup: boolean;
  allowsAdministration: boolean;
  visualPriority: number;
  organizationId?: string | null;
  active: boolean;
  version: number;
  userCount?: number;
  permissionCount?: number;
  updatedAt?: string | null;
};

export type GroupPermission = {
  id: string;
  permissionId: string;
  permissionCode: string;
  permissionName: string;
  grantType: string;
  scope: string;
  status: string;
  organizationId?: string | null;
  storeId?: string | null;
  reason?: string | null;
  version?: number;
};

export type CatalogModule = {
  id: string | null;
  code: string;
  name: string;
  description?: string | null;
  resources: CatalogResource[];
};

export type CatalogResource = {
  id: string | null;
  code: string;
  name: string;
  description?: string | null;
  actions: CatalogAction[];
};

export type CatalogAction = {
  id: string | null;
  code: string;
  name: string;
  description?: string | null;
  permissionCode: string;
  permissionId: string;
  riskLevel?: string;
  defaultScope?: string;
  sensitive?: boolean;
  requiresJustification?: boolean;
  active?: boolean;
};

export type EffectivePermissionItem = {
  id: string;
  code: string;
  name: string;
  module: string;
  resource: string;
  scope: string;
  riskLevel: string;
};

export type ReplacePermissionsResult = {
  groupId: string;
  groupName: string;
  version: number;
  totalPermissions: number;
  addedPermissions: string[];
  removedPermissions: string[];
  effectivePermissions: EffectivePermissionItem[];
};

export type AccessChangeHistory = {
  id: string;
  organizationId?: string | null;
  actorUserId?: string | null;
  targetUserId?: string | null;
  groupId?: string | null;
  permissionId?: string | null;
  changeType: string;
  details?: string | null;
  occurredAt: string;
};

export type GroupUserAssignment = {
  id: string;
  userId?: string;
  userName?: string;
  userLogin?: string;
  groupId: string;
  groupCode: string;
  groupName: string;
  storeId?: string | null;
  validFrom: string;
  validTo?: string | null;
  status: string;
  primaryGroup: boolean;
  reason?: string | null;
};

export type EffectivePermission = {
  code: string;
  scopes: { type: string; storeId?: string | null; organizationId?: string | null }[];
  grantedByGroups: { groupId: string; groupName: string; groupCode: string }[];
};

export const accessGroupsApi = {
  list(search?: string, activeOnly = false) {
    return http.get<ApiResponse<AccessGroup[]>>('/api/v1/access-groups', {
      params: { search, activeOnly },
    });
  },
  get(id: string) {
    return http.get<ApiResponse<AccessGroup>>(`/api/v1/access-groups/${id}`);
  },
  create(payload: {
    code: string;
    name: string;
    description?: string;
    groupType?: string;
    defaultScope?: string;
  }) {
    return http.post<ApiResponse<AccessGroup>>('/api/v1/access-groups', payload);
  },
  update(
    id: string,
    payload: {
      name: string;
      description?: string;
      groupType?: string;
      defaultScope?: string;
      defaultGroup?: boolean;
      allowsAdministration?: boolean;
      visualPriority?: number;
      version: number;
    },
  ) {
    return http.put<ApiResponse<AccessGroup>>(`/api/v1/access-groups/${id}`, payload);
  },
  activate(id: string) {
    return http.post<ApiResponse<AccessGroup>>(`/api/v1/access-groups/${id}/activate`);
  },
  deactivate(id: string) {
    return http.post<ApiResponse<AccessGroup>>(`/api/v1/access-groups/${id}/deactivate`);
  },
  duplicate(id: string, newCode: string, newName: string) {
    return http.post<ApiResponse<AccessGroup>>(`/api/v1/access-groups/${id}/duplicate`, {
      newCode,
      newName,
    });
  },
  permissions(id: string) {
    return http.get<ApiResponse<GroupPermission[]>>(`/api/v1/access-groups/${id}/permissions`);
  },
  replacePermissions(
    id: string,
    payload: {
      permissionIds?: string[];
      permissionCodes?: string[];
      scope?: string;
      reason?: string;
      expectedVersion: number;
    },
  ) {
    return http.put<ApiResponse<ReplacePermissionsResult>>(`/api/v1/access-groups/${id}/permissions`, {
      permissionIds: payload.permissionIds,
      permissionCodes: payload.permissionCodes,
      scope: payload.scope ?? 'ORGANIZATION',
      reason: payload.reason,
      expectedVersion: payload.expectedVersion,
      version: payload.expectedVersion,
    });
  },
  catalog() {
    return http.get<ApiResponse<{ modules: CatalogModule[] }>>('/api/v1/access-catalog');
  },
  history(id: string) {
    return http.get<ApiResponse<AccessChangeHistory[]>>(`/api/v1/access-groups/${id}/history`);
  },
  compare(groupAId: string, groupBId: string) {
    return http.get<
      ApiResponse<{ groupAId: string; groupBId: string; onlyInA: string[]; onlyInB: string[]; shared: string[] }>
    >('/api/v1/access-groups/compare', { params: { groupAId, groupBId } });
  },
  users(id: string) {
    return http.get<ApiResponse<GroupUserAssignment[]>>(`/api/v1/access-groups/${id}/users`);
  },
};

export const effectiveAccessApi = {
  forUser(userId: string) {
    return http.get<
      ApiResponse<{
        userId: string;
        organizationId: string;
        accessVersion: number;
        permissions: EffectivePermission[];
      }>
    >(`/api/v1/users/${userId}/effective-access`);
  },
  explain(userId: string, code: string) {
    return http.get<ApiResponse<{ explanation: string; granted: boolean }>>(
      `/api/v1/users/${userId}/permissions/${code}/explain`,
    );
  },
};

export const userGroupsApi = {
  list(userId: string) {
    return http.get<
      ApiResponse<
        {
          id: string;
          groupId: string;
          groupCode: string;
          groupName: string;
          storeId?: string | null;
          validFrom: string;
          validTo?: string | null;
          status: string;
          primaryGroup: boolean;
          reason?: string | null;
        }[]
      >
    >(`/api/v1/users/${userId}/groups`);
  },
  assign(userId: string, groupId: string, primaryGroup?: boolean, storeId?: string) {
    return http.post(`/api/v1/users/${userId}/groups`, {
      groupId,
      primaryGroup: primaryGroup ?? false,
      storeId,
    });
  },
  remove(userId: string, assignmentId: string, reason?: string) {
    return http.delete(`/api/v1/users/${userId}/group-assignments/${assignmentId}`, {
      params: { reason },
    });
  },
  setPrimary(userId: string, groupId: string, storeId?: string) {
    return http.put(`/api/v1/users/${userId}/groups/primary`, { groupId, storeId });
  },
};
