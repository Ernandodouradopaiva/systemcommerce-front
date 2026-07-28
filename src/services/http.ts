import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { emitSessionInvalidated } from '@/auth/sessionEvents';
import { tokenStore } from '@/auth/tokenStore';
import { parseApiError } from '@/services/httpErrors';
import {
  emitStoreContextInvalidated,
  STORE_CONTEXT_ERROR_CODES,
} from '@/storeContext/storeContextEvents';
import { storeContextStorage, storeHeaderRef } from '@/storeContext/storeContextStorage';
import type { ApiResponse, AuthTokenResponse } from '@/types/api';
import { ApiClientError } from '@/utils/errors';
import { createCorrelationId } from '@/utils/id';

const CORRELATION_HEADER = 'X-Correlation-Id';

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

function getBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL;
  if (!url) {
    throw new Error('VITE_API_URL não configurada');
  }
  return url.replace(/\/$/, '');
}

function clearSessionAndNotify(reason: string): void {
  tokenStore.clear();
  emitSessionInvalidated(reason);
}

async function refreshAccessToken(client: AxiosInstance): Promise<string | null> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  const response = await client.post<ApiResponse<AuthTokenResponse>>(
    '/api/v1/auth/refresh',
    { refreshToken },
    { headers: { [CORRELATION_HEADER]: createCorrelationId() } },
  );

  const payload = response.data.data;
  tokenStore.setAccessToken(payload.accessToken);
  tokenStore.setRefreshToken(payload.refreshToken);
  tokenStore.setUser(payload.user);
  return payload.accessToken;
}

function createHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: getBaseUrl(),
    timeout: 30_000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    config.headers.set(CORRELATION_HEADER, createCorrelationId());

    const token = tokenStore.getAccessToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }

    const storeId = storeHeaderRef.current;
    if (storeId) {
      config.headers.set('X-Store-Id', storeId);
    } else {
      config.headers.delete('X-Store-Id');
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as RetryConfig | undefined;
      const status = error.response?.status;
      const url = original?.url ?? '';

      const isAuthEndpoint =
        url.includes('/api/v1/auth/login') ||
        url.includes('/api/v1/auth/refresh') ||
        url.includes('/api/v1/auth/password/forgot') ||
        url.includes('/api/v1/auth/password/reset');

      if (status === 401 && original && !original._retry && !isAuthEndpoint) {
        original._retry = true;

        try {
          if (!refreshPromise) {
            refreshPromise = refreshAccessToken(client).finally(() => {
              refreshPromise = null;
            });
          }

          const newToken = await refreshPromise;
          if (!newToken) {
            clearSessionAndNotify('TOKEN_EXPIRED');
            throw parseApiError(error);
          }

          original.headers.set('Authorization', `Bearer ${newToken}`);
          return client.request(original);
        } catch (refreshError) {
          clearSessionAndNotify('TOKEN_EXPIRED');
          if (refreshError instanceof ApiClientError) {
            throw refreshError;
          }
          throw parseApiError(error);
        }
      }

      const parsed = parseApiError(error);
      if (
        parsed instanceof ApiClientError &&
        STORE_CONTEXT_ERROR_CODES.has(parsed.code)
      ) {
        storeHeaderRef.current = null;
        storeContextStorage.clear();
        emitStoreContextInvalidated(parsed.code);
      }
      throw parsed;
    },
  );

  return client;
}

export const http = createHttpClient();
