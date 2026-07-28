const REFRESH_TOKEN_KEY = 'sc.refreshToken';
const USER_KEY = 'sc.user';

let accessToken: string | null = null;

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  login: string;
  roles: string[];
  permissions: string[];
};

export const tokenStore = {
  getAccessToken(): string | null {
    return accessToken;
  },

  setAccessToken(token: string | null): void {
    accessToken = token;
  },

  getRefreshToken(): string | null {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setRefreshToken(token: string | null): void {
    if (!token) {
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      return;
    }
    sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  getUser(): StoredUser | null {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  },

  setUser(user: StoredUser | null): void {
    if (!user) {
      sessionStorage.removeItem(USER_KEY);
      return;
    }
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clear(): void {
    accessToken = null;
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};
