import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '@/auth/authApi';
import { userHasAnyPermission, userHasPermission } from '@/auth/permissionAliases';
import { onSessionInvalidated } from '@/auth/sessionEvents';
import { tokenStore, type StoredUser } from '@/auth/tokenStore';
import type { AuthTokenResponse } from '@/types/api';
import { ApiClientError } from '@/utils/errors';

type AuthStatus = 'bootstrapping' | 'authenticated' | 'anonymous';

type AuthContextValue = {
  status: AuthStatus;
  user: StoredUser | null;
  isAuthenticated: boolean;
  sessionMessage: string | null;
  clearSessionMessage: () => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<string>;
  hasPermission: (permission: string | string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function applySession(payload: AuthTokenResponse): StoredUser {
  tokenStore.setAccessToken(payload.accessToken);
  tokenStore.setRefreshToken(payload.refreshToken);
  tokenStore.setUser(payload.user);
  return payload.user;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('bootstrapping');
  const [user, setUser] = useState<StoredUser | null>(null);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const clearLocalSession = useCallback((message?: string) => {
    tokenStore.clear();
    setUser(null);
    setStatus('anonymous');
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const refreshToken = tokenStore.getRefreshToken();

      if (!refreshToken) {
        tokenStore.clear();
        if (!cancelled) {
          setUser(null);
          setStatus('anonymous');
        }
        return;
      }

      try {
        const response = await authApi.refresh(refreshToken);
        if (cancelled) {
          return;
        }
        const nextUser = applySession(response.data.data);
        setUser(nextUser);
        setStatus('authenticated');
      } catch {
        tokenStore.clear();
        if (!cancelled) {
          setUser(null);
          setStatus('anonymous');
          setSessionMessage('Sua sessão expirou. Faça login novamente.');
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return onSessionInvalidated(() => {
      clearLocalSession('Sua sessão expirou. Faça login novamente.');
    });
  }, [clearLocalSession]);

  const login = useCallback(async (username: string, password: string) => {
    const response = await authApi.login({ username, password });
    const nextUser = applySession(response.data.data);
    setUser(nextUser);
    setStatus('authenticated');
    setSessionMessage(null);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch (error) {
      if (!(error instanceof ApiClientError)) {
        const message = error instanceof Error ? error.message : 'Falha inesperada no logout';
        console.error('[auth] logout falhou:', message);
      }
    } finally {
      clearLocalSession();
    }
  }, [clearLocalSession]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const response = await authApi.changePassword(currentPassword, newPassword);
      const message = response.data.data.message;
      // API revoga refresh tokens — encerra sessão local e exige novo login
      clearLocalSession(message || 'Senha alterada. Faça login novamente.');
      return message;
    },
    [clearLocalSession],
  );

  const hasPermission = useCallback(
    (permission: string | string[]) => {
      if (!user) {
        return false;
      }
      const required = Array.isArray(permission) ? permission : [permission];
      return required.every((code) => userHasPermission(user.permissions, code));
    },
    [user],
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]) => {
      if (!user || permissions.length === 0) {
        return false;
      }
      return userHasAnyPermission(user.permissions, permissions);
    },
    [user],
  );

  const clearSessionMessage = useCallback(() => setSessionMessage(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      isAuthenticated: status === 'authenticated' && user !== null,
      sessionMessage,
      clearSessionMessage,
      login,
      logout,
      changePassword,
      hasPermission,
      hasAnyPermission,
    }),
    [
      status,
      user,
      sessionMessage,
      clearSessionMessage,
      login,
      logout,
      changePassword,
      hasPermission,
      hasAnyPermission,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return ctx;
}
