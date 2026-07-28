import AddIcon from '@mui/icons-material/Add';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { PERMISSIONS } from '@/types/permissions';
import { unitsOfMeasureApi, type UnitOfMeasure } from '@/unitsOfMeasure/unitsOfMeasureApi';

export function UnitsOfMeasurePage() {
  const { showError, showMessage } = useGlobalError();
  const [rows, setRows] = useState<UnitOfMeasure[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await unitsOfMeasureApi.list({ size: 100 });
      setRows(res.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    void load();
  }, [load]);

  const columns: DataTableColumn<UnitOfMeasure>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'name', label: 'Nome', render: (r) => r.name },
    { id: 'symbol', label: 'Símbolo', render: (r) => r.symbol ?? '—' },
    { id: 'status', label: 'Situação', render: (r) => r.status },
  ];

  return (
    <>
      <PageHeader
        title="Unidades de medida"
        actions={
          <CanAccess permission={PERMISSIONS.UOM_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Nova unidade
            </Button>
          </CanAccess>
        }
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Nova unidade</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Código" value={code} onChange={(e) => setCode(e.target.value)} fullWidth />
            <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                await unitsOfMeasureApi.create({ code: code.trim(), name: name.trim() });
                showMessage('Unidade criada', 'success');
                setOpen(false);
                setCode('');
                setName('');
                await load();
              } catch (e) {
                showError(e);
              }
            }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
