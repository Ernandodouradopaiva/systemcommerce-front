import type { CatalogAction, CatalogModule, CatalogResource } from '@/accessGroups/accessGroupsApi';

export type GroupPermissionSelection = {
  permissionId: string;
  permissionCode: string;
  selected: boolean;
  originallySelected: boolean;
  changed: boolean;
};

export type PermissionChangeKind = 'added' | 'removed' | 'unchanged';

export type MatrixFilters = {
  search: string;
  moduleCode: string;
  resourceCode: string;
  scope: string;
  selection: 'all' | 'selected' | 'unselected' | 'changed' | 'critical';
};

export function emptyMatrixFilters(): MatrixFilters {
  return {
    search: '',
    moduleCode: '',
    resourceCode: '',
    scope: '',
    selection: 'all',
  };
}

export function buildSelections(
  catalog: CatalogModule[],
  selectedIds: Iterable<string>,
  originalIds: Iterable<string>,
): Map<string, GroupPermissionSelection> {
  const selected = new Set(selectedIds);
  const original = new Set(originalIds);
  const map = new Map<string, GroupPermissionSelection>();
  for (const mod of catalog) {
    for (const resource of mod.resources) {
      for (const action of resource.actions) {
        const isSelected = selected.has(action.permissionId);
        const wasSelected = original.has(action.permissionId);
        map.set(action.permissionId, {
          permissionId: action.permissionId,
          permissionCode: action.permissionCode,
          selected: isSelected,
          originallySelected: wasSelected,
          changed: isSelected !== wasSelected,
        });
      }
    }
  }
  return map;
}

export function changeKind(selection: GroupPermissionSelection): PermissionChangeKind {
  if (selection.selected && !selection.originallySelected) return 'added';
  if (!selection.selected && selection.originallySelected) return 'removed';
  return 'unchanged';
}

export function summarizeChanges(selections: Map<string, GroupPermissionSelection>) {
  const added: GroupPermissionSelection[] = [];
  const removed: GroupPermissionSelection[] = [];
  let selectedCount = 0;
  for (const item of selections.values()) {
    if (item.selected) selectedCount += 1;
    const kind = changeKind(item);
    if (kind === 'added') added.push(item);
    if (kind === 'removed') removed.push(item);
  }
  return {
    added,
    removed,
    dirtyCount: added.length + removed.length,
    selectedCount,
  };
}

export function triState(selectedCount: number, total: number): boolean | 'indeterminate' {
  if (total === 0 || selectedCount === 0) return false;
  if (selectedCount === total) return true;
  return 'indeterminate';
}

export function resourcePermissionIds(resource: CatalogResource): string[] {
  return resource.actions.map((a) => a.permissionId);
}

export function modulePermissionIds(mod: CatalogModule): string[] {
  return mod.resources.flatMap(resourcePermissionIds);
}

export function matchesFilters(
  mod: CatalogModule,
  resource: CatalogResource,
  action: CatalogAction,
  selection: GroupPermissionSelection | undefined,
  filters: MatrixFilters,
): boolean {
  const q = filters.search.trim().toLowerCase();
  if (q) {
    const hay = [
      action.permissionCode,
      action.name,
      action.description ?? '',
      mod.code,
      mod.name,
      resource.code,
      resource.name,
      action.defaultScope ?? '',
      action.riskLevel ?? '',
    ]
      .join(' ')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  if (filters.moduleCode && mod.code !== filters.moduleCode) return false;
  if (filters.resourceCode && resource.code !== filters.resourceCode) return false;
  if (filters.scope && (action.defaultScope ?? 'ORGANIZATION') !== filters.scope) return false;

  const selected = selection?.selected ?? false;
  const changed = selection?.changed ?? false;
  const critical =
    (action.riskLevel ?? '').toUpperCase() === 'CRITICAL' || Boolean(action.sensitive);

  switch (filters.selection) {
    case 'selected':
      return selected;
    case 'unselected':
      return !selected;
    case 'changed':
      return changed;
    case 'critical':
      return critical;
    default:
      return true;
  }
}

export function filterCatalog(catalog: CatalogModule[], filters: MatrixFilters, selected: Set<string>, original: Set<string>) {
  const selections = buildSelections(catalog, selected, original);
  return catalog
    .map((mod) => {
      const resources = mod.resources
        .map((resource) => {
          const actions = resource.actions.filter((action) =>
            matchesFilters(mod, resource, action, selections.get(action.permissionId), filters),
          );
          return { ...resource, actions };
        })
        .filter((r) => r.actions.length > 0);
      return { ...mod, resources };
    })
    .filter((m) => m.resources.length > 0);
}

export function toggleMany(selected: Set<string>, ids: string[], on: boolean): Set<string> {
  const next = new Set(selected);
  for (const id of ids) {
    if (on) next.add(id);
    else next.delete(id);
  }
  return next;
}

export function visiblePermissionIds(filtered: CatalogModule[]): string[] {
  return filtered.flatMap(modulePermissionIds);
}

export function riskColor(risk?: string | null): 'default' | 'warning' | 'error' | 'info' | 'success' {
  switch ((risk ?? '').toUpperCase()) {
    case 'CRITICAL':
      return 'error';
    case 'HIGH':
      return 'warning';
    case 'LOW':
      return 'success';
    default:
      return 'info';
  }
}
