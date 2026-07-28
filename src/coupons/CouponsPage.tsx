import AddIcon from '@mui/icons-material/Add';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { InlineLoader } from '@/components/InlineLoader';
import { PageHeader } from '@/components/PageHeader';
import { http } from '@/services/http';
import type { ApiResponse, PageResponse } from '@/types/api';
import { PERMISSIONS } from '@/types/permissions';

type Coupon = {
  id: string;
  code: string;
  description?: string | null;
  status: string;
  usedCount: number;
  maxUses?: number | null;
};

export function CouponsPage() {
  const { showError, showMessage } = useGlobalError();
  const [rows, setRows] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await http.get<PageResponse<Coupon>>('/api/v1/coupons', { params: { size: 50 } });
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

  const columns: DataTableColumn<Coupon>[] = [
    { id: 'code', label: 'Código', render: (r) => r.code },
    { id: 'description', label: 'Descrição', render: (r) => r.description ?? '—' },
    {
      id: 'uses',
      label: 'Usos',
      render: (r) => `${r.usedCount}${r.maxUses != null ? ` / ${r.maxUses}` : ''}`,
    },
    { id: 'status', label: 'Situação', render: (r) => r.status },
  ];

  return (
    <>
      <PageHeader
        title="Cupons"
        actions={
          <CanAccess permission={PERMISSIONS.COUPON_MANAGE}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Novo cupom
            </Button>
          </CanAccess>
        }
      />
      {loading ? <InlineLoader /> : <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Novo cupom</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Código" value={code} onChange={(e) => setCode(e.target.value)} fullWidth />
            <TextField
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
                await http.post<ApiResponse<Coupon>>('/api/v1/coupons', {
                  code: code.trim(),
                  description: description.trim() || null,
                });
                showMessage('Cupom criado', 'success');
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
