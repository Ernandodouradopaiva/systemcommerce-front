import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';

export type PosSettingScope = 'GLOBAL' | 'STORE' | 'TERMINAL';
export type PosSettingValueType = 'BOOLEAN' | 'INTEGER' | 'DECIMAL' | 'STRING' | 'JSON';

export type PosSettingDefinition = {
  id: string;
  settingKey: string;
  valueType: PosSettingValueType;
  category: string;
  label: string;
  description?: string | null;
  defaultValue: string;
  minValue?: number | null;
  maxValue?: number | null;
  allowedValues?: string | null;
  critical: boolean;
  sortOrder: number;
};

export type PosSetting = {
  id: string;
  settingKey: string;
  valueType?: PosSettingValueType | null;
  category?: string | null;
  label: string;
  critical: boolean;
  scope: PosSettingScope;
  storeId?: string | null;
  storeCode?: string | null;
  terminalId?: string | null;
  terminalCode?: string | null;
  value: string;
  updatedAt?: string | null;
  version: number;
};

export type PosEffectiveSettingItem = {
  settingKey: string;
  valueType: PosSettingValueType;
  category: string;
  label: string;
  critical: boolean;
  value: string;
  resolvedFrom: PosSettingScope;
  overrideId?: string | null;
  defaultValue: string;
};

export type PosEffectiveSettings = {
  storeId?: string | null;
  terminalId?: string | null;
  settings: PosEffectiveSettingItem[];
};

export type PosSettingHistory = {
  id: string;
  settingId?: string | null;
  settingKey: string;
  scope: PosSettingScope;
  storeId?: string | null;
  terminalId?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE' | 'VALIDATE';
  reason?: string | null;
  changedById?: string | null;
  changedByName?: string | null;
  changedAt: string;
  correlationId?: string | null;
};

export type PosSettingValidateResult = {
  valid: boolean;
  settingKey: string;
  normalizedValue?: string | null;
  errors: string[];
};

export const posSettingsApi = {
  definitions() {
    return http.get<ApiResponse<PosSettingDefinition[]>>('/api/v1/pos/settings/definitions');
  },

  list(params?: {
    scope?: PosSettingScope;
    storeId?: string;
    terminalId?: string;
    settingKey?: string;
    page?: number;
    size?: number;
  }) {
    return http.get<PageResponse<PosSetting>>('/api/v1/pos/settings', { params });
  },

  effective(params?: { storeId?: string; terminalId?: string }) {
    return http.get<ApiResponse<PosEffectiveSettings>>('/api/v1/pos/settings/effective', { params });
  },

  history(params?: {
    settingKey?: string;
    storeId?: string;
    terminalId?: string;
    page?: number;
    size?: number;
  }) {
    return http.get<PageResponse<PosSettingHistory>>('/api/v1/pos/settings/history', { params });
  },

  validate(payload: {
    settingKey: string;
    scope: PosSettingScope;
    storeId?: string | null;
    terminalId?: string | null;
    value: string;
  }) {
    return http.post<ApiResponse<PosSettingValidateResult>>('/api/v1/pos/settings/validate', payload);
  },

  upsert(payload: {
    settingKey: string;
    scope: PosSettingScope;
    storeId?: string | null;
    terminalId?: string | null;
    value: string;
    reason?: string;
    expectedVersion?: number | null;
  }) {
    return http.put<ApiResponse<PosSetting>>('/api/v1/pos/settings', payload);
  },

  remove(id: string, reason?: string) {
    return http.delete(`/api/v1/pos/settings/${id}`, { params: { reason } });
  },
};
