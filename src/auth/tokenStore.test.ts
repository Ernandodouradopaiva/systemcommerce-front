import { beforeEach, describe, expect, it } from 'vitest';
import { tokenStore } from '@/auth/tokenStore';

describe('tokenStore', () => {
  beforeEach(() => {
    tokenStore.clear();
    sessionStorage.clear();
  });

  it('armazena access token em memória e refresh em sessionStorage', () => {
    tokenStore.setAccessToken('access-1');
    tokenStore.setRefreshToken('refresh-1');
    tokenStore.setUser({
      id: '1',
      name: 'Admin',
      email: 'admin@test.com',
      login: 'admin',
      roles: ['ADMIN'],
      permissions: ['USER_READ'],
    });

    expect(tokenStore.getAccessToken()).toBe('access-1');
    expect(tokenStore.getRefreshToken()).toBe('refresh-1');
    expect(tokenStore.getUser()?.login).toBe('admin');

    tokenStore.clear();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
    expect(tokenStore.getUser()).toBeNull();
  });
});
