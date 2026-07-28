import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { http } from '@/services/http';
import type { ApiResponse } from '@/types/api';

type ResolveResult = {
  unitPrice: number | string;
  priceOrigin: string;
  priceTableId?: string | null;
};

export function PriceSimulatorPage() {
  const { showError } = useGlobalError();
  const [productId, setProductId] = useState('');
  const [storeId, setStoreId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [channel, setChannel] = useState('ERP');
  const [result, setResult] = useState<ResolveResult | null>(null);

  return (
    <>
      <PageHeader title="Simulador de preço" />
      <Typography variant="body2" color="text.secondary" mb={2}>
        O preço e a origem são resolvidos exclusivamente pela API.
      </Typography>
      <Stack spacing={2} maxWidth={480}>
        <TextField
          label="Produto (UUID)"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          fullWidth
        />
        <TextField
          label="Loja (UUID)"
          value={storeId}
          onChange={(e) => setStoreId(e.target.value)}
          fullWidth
        />
        <TextField
          label="Quantidade"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          fullWidth
        />
        <TextField label="Canal" value={channel} onChange={(e) => setChannel(e.target.value)} fullWidth />
        <Button
          variant="contained"
          onClick={async () => {
            try {
              const res = await http.post<ApiResponse<ResolveResult>>('/api/v1/price-tables/resolve', {
                productId,
                storeId: storeId || null,
                quantity: Number(quantity),
                channel,
              });
              setResult(res.data.data);
            } catch (e) {
              showError(e);
              setResult(null);
            }
          }}
        >
          Resolver preço
        </Button>
        {result ? (
          <Alert severity="info">
            Preço: {String(result.unitPrice)} — Origem: {result.priceOrigin}
          </Alert>
        ) : null}
      </Stack>
    </>
  );
}
