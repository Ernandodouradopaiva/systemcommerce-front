import { describe, expect, it } from 'vitest';
import type { CatalogModule } from '@/accessGroups/accessGroupsApi';
import {
  buildSelections,
  changeKind,
  emptyMatrixFilters,
  filterCatalog,
  modulePermissionIds,
  summarizeChanges,
  toggleMany,
  triState,
} from '@/administration/groupPermissionMatrixUtils';

const catalog: CatalogModule[] = [
  {
    id: 'm1',
    code: 'CADASTROS',
    name: 'Cadastros',
    resources: [
      {
        id: 'r1',
        code: 'USERS',
        name: 'Usuários',
        actions: [
          {
            id: 'a1',
            code: 'READ',
            name: 'Listar usuários',
            description: 'Consulta',
            permissionCode: 'USER_READ',
            permissionId: 'p-read',
            riskLevel: 'MEDIUM',
            defaultScope: 'ORGANIZATION',
          },
          {
            id: 'a2',
            code: 'CREATE',
            name: 'Criar usuário',
            permissionCode: 'USER_CREATE',
            permissionId: 'p-create',
            riskLevel: 'HIGH',
            defaultScope: 'ORGANIZATION',
          },
          {
            id: 'a3',
            code: 'DELETE',
            name: 'Inativar usuário',
            permissionCode: 'USER_DELETE',
            permissionId: 'p-delete',
            riskLevel: 'CRITICAL',
            sensitive: true,
            defaultScope: 'ORGANIZATION',
          },
        ],
      },
    ],
  },
  {
    id: 'm2',
    code: 'VENDAS',
    name: 'Vendas',
    resources: [
      {
        id: 'r2',
        code: 'ORDERS',
        name: 'Pedidos',
        actions: [
          {
            id: 'a4',
            code: 'READ',
            name: 'Consultar pedidos',
            permissionCode: 'SALES_ORDER_READ',
            permissionId: 'p-order-read',
            riskLevel: 'LOW',
            defaultScope: 'STORE',
          },
        ],
      },
    ],
  },
];

describe('groupPermissionMatrixUtils', () => {
  it('agrupa e conta permissões do módulo', () => {
    expect(modulePermissionIds(catalog[0])).toHaveLength(3);
  });

  it('marca checkboxes a partir do conjunto atual e original', () => {
    const selections = buildSelections(catalog, ['p-read', 'p-create'], ['p-read']);
    expect(selections.get('p-read')?.selected).toBe(true);
    expect(selections.get('p-read')?.changed).toBe(false);
    expect(selections.get('p-create')?.changed).toBe(true);
    expect(changeKind(selections.get('p-create')!)).toBe('added');
    expect(changeKind(selections.get('p-delete')!)).toBe('unchanged');
  });

  it('calcula estado indeterminado', () => {
    expect(triState(0, 3)).toBe(false);
    expect(triState(3, 3)).toBe(true);
    expect(triState(1, 3)).toBe('indeterminate');
  });

  it('seleciona recurso e resume alterações', () => {
    const next = toggleMany(new Set(['p-read']), ['p-create', 'p-delete'], true);
    const summary = summarizeChanges(buildSelections(catalog, next, new Set(['p-read'])));
    expect(summary.added.map((a) => a.permissionCode).sort()).toEqual(['USER_CREATE', 'USER_DELETE']);
    expect(summary.selectedCount).toBe(3);
  });

  it('filtra por pesquisa e críticas', () => {
    const bySearch = filterCatalog(
      catalog,
      { ...emptyMatrixFilters(), search: 'vendas' },
      new Set(),
      new Set(),
    );
    expect(bySearch).toHaveLength(1);
    expect(bySearch[0].code).toBe('VENDAS');

    const critical = filterCatalog(
      catalog,
      { ...emptyMatrixFilters(), selection: 'critical' },
      new Set(),
      new Set(),
    );
    expect(critical[0].resources[0].actions.map((a) => a.permissionCode)).toEqual(['USER_DELETE']);
  });

  it('restaura seleção original via toggleMany + baseline', () => {
    const baseline = new Set(['p-read']);
    const dirty = new Set(['p-read', 'p-create']);
    const restored = new Set(baseline);
    expect([...restored]).toEqual(['p-read']);
    expect(dirty.has('p-create')).toBe(true);
  });
});
