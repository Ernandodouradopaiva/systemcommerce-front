import AddIcon from '@mui/icons-material/Add';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { carriersApi, type Carrier } from '@/carriers/carriersApi';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { PERMISSIONS } from '@/types/permissions';

export function CarriersPage() {
  const { showError, showMessage } = useGlobalError();
  const [rows, setRows] = useState<Carrier[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [legalName, setLegalName] = useState('');
  const [document, setDocument] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await carriersApi.list({ size: 50 });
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

  const columns: DataTableColumn<Carrier>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'legalName', label: 'Razão social', render: (r) => r.legalName },
    { id: 'document', label: 'CNPJ', render: (r) => r.document },
    { id: 'status', label: 'Situação', render: (r) => r.status },
  ];

  return (
    <>
      <PageHeader
        title="Transportadoras"
        actions={
          <CanAccess permission={PERMISSIONS.CARRIER_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Nova transportadora
            </Button>
          </CanAccess>
        }
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Nova transportadora</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Código" value={code} onChange={(e) => setCode(e.target.value)} fullWidth />
            <TextField
              label="Razão social"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              fullWidth
            />
            <TextField
              label="CNPJ"
              value={document}
              onChange={(e) => setDocument(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                await carriersApi.create({
                  code: code.trim(),
                  legalName: legalName.trim(),
                  document: document.replace(/\D/g, ''),
                });
                showMessage('Transportadora criada', 'success');
                setOpen(false);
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
