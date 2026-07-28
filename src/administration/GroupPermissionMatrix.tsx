import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type { CatalogModule } from '@/accessGroups/accessGroupsApi';
import {
  buildSelections,
  changeKind,
  emptyMatrixFilters,
  filterCatalog,
  modulePermissionIds,
  resourcePermissionIds,
  riskColor,
  summarizeChanges,
  toggleMany,
  triState,
  visiblePermissionIds,
  type MatrixFilters,
} from '@/administration/groupPermissionMatrixUtils';

type Props = {
  catalog: CatalogModule[];
  selected: Set<string>;
  baseline: Set<string>;
  scopesByPermission?: Map<string, string>;
  onChangeSelected: (next: Set<string>) => void;
  onChangeScope?: (permissionId: string, scope: string) => void;
  readOnly?: boolean;
};

const SCOPES = [
  'GLOBAL_SYSTEM',
  'ORGANIZATION',
  'STORE_GROUP',
  'STORE',
  'TEAM_RECORDS',
  'OWN_RECORDS',
];

export function GroupPermissionMatrix({
  catalog,
  selected,
  baseline,
  scopesByPermission,
  onChangeSelected,
  onChangeScope,
  readOnly = false,
}: Props) {
  const [filters, setFilters] = useState<MatrixFilters>(emptyMatrixFilters());
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  const selections = useMemo(
    () => buildSelections(catalog, selected, baseline),
    [catalog, selected, baseline],
  );
  const summary = useMemo(() => summarizeChanges(selections), [selections]);
  const filtered = useMemo(
    () => filterCatalog(catalog, filters, selected, baseline),
    [catalog, filters, selected, baseline],
  );

  const moduleOptions = catalog.map((m) => ({ code: m.code, name: m.name }));
  const resourceOptions = catalog
    .filter((m) => !filters.moduleCode || m.code === filters.moduleCode)
    .flatMap((m) => m.resources.map((r) => ({ code: r.code, name: r.name, module: m.code })));

  const setTri = (ids: string[], state: boolean | 'indeterminate') => {
    if (readOnly) return;
    const on = state !== true;
    onChangeSelected(toggleMany(selected, ids, on));
  };

  const ensureExpanded = (moduleId: string) => {
    setExpandedModules((prev) => {
      if (prev.has(moduleId)) return prev;
      const next = new Set(prev);
      next.add(moduleId);
      return next;
    });
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2, position: 'sticky', top: 0, zIndex: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} mb={1}>
          <TextField
            size="small"
            label="Pesquisar"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            fullWidth
            placeholder="Nome, descrição, módulo, recurso, escopo…"
          />
          <TextField
            select
            size="small"
            label="Módulo"
            value={filters.moduleCode}
            onChange={(e) => setFilters((f) => ({ ...f, moduleCode: e.target.value, resourceCode: '' }))}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {moduleOptions.map((m) => (
              <MenuItem key={m.code} value={m.code}>
                {m.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Recurso"
            value={filters.resourceCode}
            onChange={(e) => setFilters((f) => ({ ...f, resourceCode: e.target.value }))}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {resourceOptions.map((r) => (
              <MenuItem key={`${r.module}-${r.code}`} value={r.code}>
                {r.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Escopo"
            value={filters.scope}
            onChange={(e) => setFilters((f) => ({ ...f, scope: e.target.value }))}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">Todos</MenuItem>
            {SCOPES.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Seleção"
            value={filters.selection}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                selection: e.target.value as MatrixFilters['selection'],
              }))
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">Todas</MenuItem>
            <MenuItem value="selected">Selecionadas</MenuItem>
            <MenuItem value="unselected">Não selecionadas</MenuItem>
            <MenuItem value="changed">Alteradas</MenuItem>
            <MenuItem value="critical">Críticas</MenuItem>
          </TextField>
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Chip label={`${summary.selectedCount} selecionadas`} color="primary" size="small" />
          {summary.dirtyCount > 0 && (
            <Chip label={`${summary.dirtyCount} alterações`} color="warning" size="small" />
          )}
          <Chip label={`+${summary.added.length}`} color="success" size="small" variant="outlined" />
          <Chip label={`−${summary.removed.length}`} color="error" size="small" variant="outlined" />
          {!readOnly && (
            <>
              <Button
                size="small"
                onClick={() => onChangeSelected(toggleMany(selected, visiblePermissionIds(filtered), true))}
              >
                Selecionar filtradas
              </Button>
              <Button
                size="small"
                onClick={() => onChangeSelected(toggleMany(selected, visiblePermissionIds(filtered), false))}
              >
                Limpar filtradas
              </Button>
              <Button size="small" onClick={() => onChangeSelected(new Set())}>
                Limpar todas
              </Button>
              <Button size="small" onClick={() => onChangeSelected(new Set(baseline))}>
                Restaurar originais
              </Button>
            </>
          )}
        </Stack>
      </Paper>

      {summary.dirtyCount > 0 && (
        <Alert severity="warning">
          Alterações pendentes — adicionadas: {summary.added.length}; removidas: {summary.removed.length}; total
          final: {summary.selectedCount}.
        </Alert>
      )}

      {filtered.length === 0 && (
        <Alert severity="info">Nenhuma permissão corresponde aos filtros.</Alert>
      )}

      {filtered.map((mod) => {
        const moduleIds = modulePermissionIds(mod);
        const moduleSelected = moduleIds.filter((id) => selected.has(id)).length;
        const moduleState = triState(moduleSelected, moduleIds.length);
        const moduleKey = mod.id ?? mod.code;
        const expanded = expandedModules.has(moduleKey) || expandedModules.size === 0;

        return (
          <Accordion
            key={moduleKey}
            expanded={expandedModules.size === 0 ? undefined : expanded}
            onChange={(_, isExpanded) => {
              setExpandedModules((prev) => {
                const next =
                  prev.size === 0 ? new Set(catalog.map((m) => m.id ?? m.code)) : new Set(prev);
                if (isExpanded) next.add(moduleKey);
                else next.delete(moduleKey);
                return next;
              });
            }}
            defaultExpanded
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" spacing={1} alignItems="center" width="100%" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={moduleState === true}
                  indeterminate={moduleState === 'indeterminate'}
                  disabled={readOnly}
                  onChange={() => {
                    ensureExpanded(moduleKey);
                    setTri(moduleIds, moduleState);
                  }}
                  inputProps={{ 'aria-label': `Selecionar módulo ${mod.name}` }}
                />
                <Typography fontWeight={700}>{mod.name}</Typography>
                <Chip size="small" label={mod.code} variant="outlined" />
                <Typography variant="body2" color="text.secondary">
                  {moduleSelected}/{moduleIds.length}
                </Typography>
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              {mod.resources.map((resource) => {
                const ids = resourcePermissionIds(resource);
                const resSelected = ids.filter((id) => selected.has(id)).length;
                const resState = triState(resSelected, ids.length);
                return (
                  <Box key={resource.id ?? `${mod.code}-${resource.code}`} mb={2}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <Checkbox
                        checked={resState === true}
                        indeterminate={resState === 'indeterminate'}
                        disabled={readOnly}
                        onChange={() => setTri(ids, resState)}
                        inputProps={{ 'aria-label': `Selecionar recurso ${resource.name}` }}
                      />
                      <Typography variant="subtitle1" fontWeight={600}>
                        {resource.name}
                      </Typography>
                      <Chip size="small" label={resource.code} variant="outlined" />
                      {!readOnly && (
                        <>
                          <Button size="small" onClick={() => onChangeSelected(toggleMany(selected, ids, true))}>
                            Todas
                          </Button>
                          <Button size="small" onClick={() => onChangeSelected(toggleMany(selected, ids, false))}>
                            Nenhuma
                          </Button>
                        </>
                      )}
                    </Stack>

                    <TableContainer>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell padding="checkbox">Sel.</TableCell>
                            <TableCell>Nome</TableCell>
                            <TableCell>Descrição</TableCell>
                            <TableCell>Escopo</TableCell>
                            <TableCell>Risco</TableCell>
                            <TableCell>Situação</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {resource.actions.map((action) => {
                            const sel = selections.get(action.permissionId);
                            const kind = sel ? changeKind(sel) : 'unchanged';
                            const scope =
                              scopesByPermission?.get(action.permissionId) ??
                              action.defaultScope ??
                              'ORGANIZATION';
                            const bg =
                              kind === 'added'
                                ? 'success.light'
                                : kind === 'removed'
                                  ? 'error.light'
                                  : undefined;
                            return (
                              <TableRow key={action.permissionId} sx={{ bgcolor: bg }}>
                                <TableCell padding="checkbox">
                                  <Checkbox
                                    checked={selected.has(action.permissionId)}
                                    disabled={readOnly}
                                    onChange={() => {
                                      const next = new Set(selected);
                                      if (next.has(action.permissionId)) next.delete(action.permissionId);
                                      else next.add(action.permissionId);
                                      onChangeSelected(next);
                                    }}
                                    inputProps={{ 'aria-label': action.name }}
                                  />
                                </TableCell>
                                <TableCell>{action.name}</TableCell>
                                <TableCell>{action.description || '—'}</TableCell>
                                <TableCell>
                                  {onChangeScope && selected.has(action.permissionId) ? (
                                    <TextField
                                      select
                                      size="small"
                                      value={scope}
                                      onChange={(e) => onChangeScope(action.permissionId, e.target.value)}
                                      sx={{ minWidth: 160 }}
                                    >
                                      {SCOPES.map((s) => (
                                        <MenuItem key={s} value={s}>
                                          {s}
                                        </MenuItem>
                                      ))}
                                    </TextField>
                                  ) : (
                                    scope
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    size="small"
                                    label={action.riskLevel ?? 'MEDIUM'}
                                    color={riskColor(action.riskLevel)}
                                  />
                                </TableCell>
                                <TableCell>
                                  {kind === 'added' && <Chip size="small" color="success" label="Adicionada" />}
                                  {kind === 'removed' && <Chip size="small" color="error" label="Removida" />}
                                  {kind === 'unchanged' && (
                                    <Typography variant="caption" color="text.secondary">
                                      —
                                    </Typography>
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                );
              })}
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Stack>
  );
}

export function PermissionDiffSummary({
  catalog,
  selected,
  baseline,
}: {
  catalog: CatalogModule[];
  selected: Set<string>;
  baseline: Set<string>;
}) {
  const summary = summarizeChanges(buildSelections(catalog, selected, baseline));
  const namesById = new Map(
    catalog.flatMap((m) => m.resources.flatMap((r) => r.actions)).map((a) => [a.permissionId, a.name]),
  );
  const label = (id: string, code: string) => namesById.get(id) ?? code;

  return (
    <Stack spacing={1}>
      <Typography>
        Permissões adicionadas: <strong>{summary.added.length}</strong>
      </Typography>
      <Typography>
        Permissões removidas: <strong>{summary.removed.length}</strong>
      </Typography>
      <Typography>
        Total final de permissões: <strong>{summary.selectedCount}</strong>
      </Typography>
      {summary.added.length > 0 && (
        <Box>
          <Typography variant="subtitle2">Adicionadas</Typography>
          <Typography variant="body2">
            {summary.added.map((a) => label(a.permissionId, a.permissionCode)).join(', ')}
          </Typography>
        </Box>
      )}
      {summary.removed.length > 0 && (
        <Box>
          <Typography variant="subtitle2">Removidas</Typography>
          <Typography variant="body2">
            {summary.removed.map((a) => label(a.permissionId, a.permissionCode)).join(', ')}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

/** Exposto para testes sem JSX adicional. */
export function MatrixFilterControlsStub() {
  return <FormControlLabel control={<Checkbox />} label="stub" />;
}
