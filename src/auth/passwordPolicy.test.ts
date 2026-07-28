import { describe, expect, it } from 'vitest';
import { isStrongPassword } from '@/auth/passwordPolicy';

describe('passwordPolicy', () => {
  it('aceita senhas fortes', () => {
    expect(isStrongPassword('Admin@123')).toBe(true);
  });

  it('rejeita senhas fracas', () => {
    expect(isStrongPassword('senhafraca')).toBe(false);
    expect(isStrongPassword('SEMMINUSCULA1!')).toBe(false);
    expect(isStrongPassword('Ab1!')).toBe(false);
  });
});
