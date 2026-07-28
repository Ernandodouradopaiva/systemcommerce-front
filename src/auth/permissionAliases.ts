/**
 * Equivalências de permissão espelhando hasAnyAuthority da API (ex.: SELLER_* / SALESPERSON_*).
 */
const PERMISSION_EQUIVALENTS: Record<string, readonly string[]> = {
  SELLER_READ: ['SALESPERSON_READ'],
  SALESPERSON_READ: ['SELLER_READ'],
  SELLER_CREATE: ['SALESPERSON_CREATE'],
  SALESPERSON_CREATE: ['SELLER_CREATE'],
  SELLER_UPDATE: ['SALESPERSON_UPDATE'],
  SALESPERSON_UPDATE: ['SELLER_UPDATE'],
  SALESPERSON_DELETE: ['SELLER_UPDATE'],
};

export function expandPermissions(codes: string | string[]): string[] {
  const list = Array.isArray(codes) ? codes : [codes];
  const expanded = new Set<string>();
  for (const code of list) {
    expanded.add(code);
    const equivalents = PERMISSION_EQUIVALENTS[code];
    if (equivalents) {
      for (const alias of equivalents) {
        expanded.add(alias);
      }
    }
  }
  return [...expanded];
}

export function userHasPermission(userPermissions: string[], required: string | string[]): boolean {
  const requiredList = Array.isArray(required) ? required : [required];
  const expandedRequired = expandPermissions(requiredList);
  return expandedRequired.some((code) => userPermissions.includes(code));
}

export function userHasAnyPermission(
  userPermissions: string[],
  required: string[],
): boolean {
  if (required.length === 0) {
    return false;
  }
  return required.some((code) => userHasPermission(userPermissions, code));
}
