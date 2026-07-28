import { describe, expect, it } from 'vitest';
import { userHasAnyPermission, userHasPermission } from '@/auth/permissionAliases';

describe('permissionAliases', () => {
  it('aceita SALESPERSON_READ quando o usuário tem SELLER_READ', () => {
    expect(userHasPermission(['SELLER_READ'], 'SALESPERSON_READ')).toBe(true);
  });

  it('aceita SELLER_UPDATE quando o usuário tem SALESPERSON_UPDATE', () => {
    expect(userHasPermission(['SALESPERSON_UPDATE'], 'SELLER_UPDATE')).toBe(true);
  });

  it('hasAnyPermission expande aliases bidirecionalmente', () => {
    expect(userHasAnyPermission(['SALESPERSON_CREATE'], ['SELLER_CREATE'])).toBe(true);
  });

  it('não inventa permissões fora dos aliases', () => {
    expect(userHasPermission(['CUSTOMER_READ'], 'SELLER_READ')).toBe(false);
  });
});
