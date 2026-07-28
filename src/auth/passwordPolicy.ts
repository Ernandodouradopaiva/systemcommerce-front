export const PASSWORD_POLICY_HINT =
  'Mínimo 8 caracteres, com maiúscula, minúscula, número e símbolo';

/** Espelha a política @StrongPassword da API (8–72, complexidade). */
export function isStrongPassword(value: string): boolean {
  if (value.length < 8 || value.length > 72) {
    return false;
  }
  return (
    /[A-Z]/.test(value) &&
    /[a-z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}
