import SearchIcon from '@mui/icons-material/Search';
import {
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { PURCHASE_RECEIPT_STATUS_LABELS } from '@/purchaseReceipts/types';
import { usePurchaseReceiptsQuery } from '@/purchaseReceipts/usePurchaseReceipts';
import { useCurrentStore } from '@/storeContext/StoreContext';

export function PurchaseReceiptsPage() {
  const navigate = useNavigate();
  const { currentStoreId } = useCurrentStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  useEffect(() => {
    setPage(0);
  }, [search, currentStoreId]);

  const params = useMemo(
    () => ({ page, size, storeId: currentStoreId || undefined, search: search || undefined }),
    [page, size, currentStoreId, search],
  );

  const query = usePurchaseReceiptsQuery(params);
  const data = query.data;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Recebimentos de compra"
        description="Recebimentos e conferências de mercadoria. Estoque e status são decididos pela API."
      />

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mb={2}>
          <TextField
            label="Buscar (número, NF, fornecedor)"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1 }} /> }}
            sx={{ minWidth: 260 }}
          />
        </Stack>

        {query.isLoading ? (
          <PageLoader label="Carregando recebimentos..." />
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Número</TableCell>
                  <TableCell>Pedido</TableCell>
                  <TableCell>Fornecedor</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>NF</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.data ?? []).map((receipt) => (
                  <TableRow
                    key={receipt.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/purchase-receipts/${receipt.id}`)}
                  >
                    <TableCell>{receipt.receiptNumber}</TableCell>
                    <TableCell>{receipt.purchaseOrderNumber}</TableCell>
                    <TableCell>{receipt.supplierName}</TableCell>
                    <TableCell>{receipt.receiptDate}</TableCell>
                    <TableCell>{receipt.invoiceNumber ?? '—'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={PURCHASE_RECEIPT_STATUS_LABELS[receipt.status] ?? receipt.status}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {(data?.data?.length ?? 0) === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Typography color="text.secondary" py={2} textAlign="center">
                        Nenhum recebimento encontrado.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={data?.page.totalElements ?? 0}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={size}
              onRowsPerPageChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
              labelRowsPerPage="Itens por página"
            />
          </>
        )}
      </Paper>
    </Stack>
  );
}
