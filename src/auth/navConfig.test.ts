import { describe, expect, it } from 'vitest';
import { filterNavItems, NAV_ITEMS } from '@/auth/navConfig';

describe('filterNavItems', () => {
  it('filtra itens pelos códigos retornados pela API', () => {
    const visible = filterNavItems(NAV_ITEMS, [
      'DASHBOARD_READ',
      'CUSTOMER_READ',
      'SALE_CREATE',
      'CATEGORY_MANAGE',
    ]);
    const paths = visible.map((item) => item.to);

    expect(paths).toContain('/dashboard');
    expect(paths).toContain('/customers');
    expect(paths).toContain('/categories');
    expect(paths).toContain('/sales');
    expect(paths).not.toContain('/users');
    expect(paths).not.toContain('/reports');
    expect(paths).not.toContain('/audit-logs');
    expect(paths).not.toContain('/products');
  });

  it('exibe auditoria global com AUDIT_READ e auditoria PDV quando permitido', () => {
    const visible = filterNavItems(NAV_ITEMS, ['AUDIT_READ']);
    expect(visible.map((i) => i.to)).toEqual(['/pdv/auditoria', '/audit-logs']);
  });

  it('não inventa permissões — item exige match exato com a lista da API', () => {
    const visible = filterNavItems(NAV_ITEMS, ['CUSTOMER_CREATE']);
    expect(visible.map((i) => i.to)).toEqual([]);
  });

  it('exibe PDV com POS_SALE_CREATE', () => {
    const visible = filterNavItems(NAV_ITEMS, ['POS_SALE_CREATE']);
    expect(visible.map((i) => i.to)).toEqual(['/pdv']);
  });
});
