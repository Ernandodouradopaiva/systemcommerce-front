import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Autocomplete,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CanAccess } from '@/auth/CanAccess';
import { DataTable, type DataTableColumn } from '@/components/DataTable';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { productsApi } from '@/products/productsApi';
import type { Product } from '@/products/types';
import {
  useCreateSupplierProductMutation,
  useDeleteSupplierProductMutation,
  useSupplierProductsQuery,
  useUpdateSupplierProductMutation,
} from '@/suppliers/useSupplierResources';
import type { SupplierProductLink, SupplierProductLinkPayload } from '@/suppliers/types';
import { formatMoney } from '@/utils/format';
import { PERMISSIONS } from '@/types/permissions';

const emptyForm: SupplierProductLinkPayload = {
  productId: '',
  supplierSku: '',
  lastPurchasePrice: null,
  leadTimeDays: null,
  active: true,
};

export function SupplierProductsTab({ supplierId }: { supplierId: string }) {
  const { showError, showMessage } = useGlobalError();
  const query = useSupplierProductsQuery(supplierId);
  const createMutation = useCreateSupplierProductMutation(supplierId);
  const updateMutation = useUpdateSupplierProductMutation(supplierId);
  const deleteMutation = useDeleteSupplierProductMutation(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierProductLink | null>(null);
  const [form, setForm] = useState<SupplierProductLinkPayload>(emptyForm);
  const [productSearch, setProductSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const productsQuery = useQuery({
    queryKey: ['products', 'search-for-supplier', productSearch],
    enabled: open && !editing,
    queryFn: async () => (await productsApi.list({ search: productSearch, size: 20 })).data.data,
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSelectedProduct(null);
    setProductSearch('');
    setOpen(true);
  };

  const openEdit = (link: SupplierProductLink) => {
    setEditing(link);
    setForm({
      productId: link.productId,
      supplierSku: link.supplierSku ?? '',
      lastPurchasePrice: link.lastPurchasePrice,
      leadTimeDays: link.leadTimeDays,
      active: link.active,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.productId) {
      showError(new Error('Selecione um produto'));
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ linkId: editing.id, payload: form });
        showMessage('Produto do fornecedor atualizado', 'success');
      } else {
        await createMutation.mutateAsync(form);
        showMessage('Produto vinculado ao fornecedor', 'success');
      }
      setOpen(false);
    } catch (error) {
      showError(error);
    }
  };

  const remove = async (link: SupplierProductLink) => {
    try {
      await deleteMutation.mutateAsync(link.id);
      showMessage('Vínculo removido', 'success');
    } catch (error) {
      showError(error);
    }
  };

  const columns: DataTableColumn<SupplierProductLink>[] = [
    { id: 'sku', label: 'SKU', render: (row) => row.productSku ?? '—' },
    { id: 'name', label: 'Produto', render: (row) => row.productName ?? '—' },
    { id: 'supplierSku', label: 'SKU do fornecedor', render: (row) => row.supplierSku ?? '—' },
    {
      id: 'price',
      label: 'Último preço de compra',
      align: 'right',
      render: (row) => (row.lastPurchasePrice != null ? formatMoney(row.lastPurchasePrice) : '—'),
    },
    { id: 'leadTime', label: 'Lead time (dias)', render: (row) => row.leadTimeDays ?? '—' },
    {
      id: 'active',
      label: 'Situação',
      render: (row) => (
        <Chip size="small" label={row.active ? 'Ativo' : 'Inativo'} color={row.active ? 'success' : 'default'} />
      ),
    },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      render: (row) => (
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <IconButton size="small" onClick={() => openEdit(row)} aria-label="Editar produto do fornecedor">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => void remove(row)} aria-label="Remover produto do fornecedor">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </CanAccess>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <CanAccess permission={PERMISSIONS.SUPPLIER_UPDATE}>
          <Button startIcon={<AddIcon />} variant="contained" onClick={openCreate}>
            Vincular produto
          </Button>
        </CanAccess>
      </Stack>

      <DataTable
        columns={columns}
        rows={query.data ?? []}
        rowKey={(row) => row.id}
        emptyMessage="Nenhum produto vinculado a este fornecedor."
        ariaLabel="Produtos do fornecedor"
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar vínculo de produto' : 'Vincular produto ao fornecedor'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                options={productsQuery.data ?? []}
                disabled={Boolean(editing)}
                value={selectedProduct}
                onChange={(_, value) => {
                  setSelectedProduct(value);
                  setForm((prev) => ({ ...prev, productId: value?.id ?? '' }));
                }}
                onInputChange={(_, value) => setProductSearch(value)}
                getOptionLabel={(option) => `${option.sku} — ${option.name}`}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                loading={productsQuery.isFetching}
                renderInput={(params) => <TextField {...params} label="Produto" required />}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="SKU do fornecedor"
                fullWidth
                value={form.supplierSku ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, supplierSku: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Lead time (dias)"
                type="number"
                fullWidth
                value={form.leadTimeDays ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    leadTimeDays: e.target.value === '' ? null : Number(e.target.value),
                  }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Último preço de compra (R$)"
                type="number"
                fullWidth
                value={form.lastPurchasePrice ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    lastPurchasePrice: e.target.value === '' ? null : Number(e.target.value),
                  }))
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(form.active)}
                    onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  />
                }
                label="Vínculo ativo"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => void submit()}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
