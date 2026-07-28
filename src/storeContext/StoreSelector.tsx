import StorefrontIcon from '@mui/icons-material/Storefront';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useCurrentStore } from '@/storeContext/StoreContext';
import { useGlobalError } from '@/components/GlobalErrorProvider';

export function StoreSelector() {
  const {
    stores,
    currentStore,
    currentStoreId,
    defaultStoreId,
    viewMode,
    isConsolidated,
    canUseConsolidated,
    loading,
    switchStore,
    setConsolidatedView,
  } = useCurrentStore();
  const { showError } = useGlobalError();
  const [busy, setBusy] = useState(false);

  const handleChange = async (value: string) => {
    if (value === '__consolidated__') {
      setConsolidatedView(true);
      return;
    }
    if (value === currentStoreId && !isConsolidated) {
      return;
    }
    setBusy(true);
    try {
      await switchStore(value);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Não foi possível trocar de loja';
      showError(msg);
    } finally {
      setBusy(false);
    }
  };

  const selectValue = isConsolidated ? '__consolidated__' : (currentStoreId ?? '');

  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'rgba(99,102,241,0.1)',
          color: 'primary.main',
          flexShrink: 0,
        }}
      >
        <StorefrontIcon fontSize="small" />
      </Box>
      <FormControl
        size="small"
        sx={{
          minWidth: { xs: 140, sm: 240 },
          '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' },
        }}
        disabled={loading || busy}
      >
        <InputLabel id="store-selector-label">Loja</InputLabel>
        <Select
          labelId="store-selector-label"
          label="Loja"
          value={selectValue}
          onChange={(e) => void handleChange(String(e.target.value))}
        >
          {canUseConsolidated ? (
            <MenuItem value="__consolidated__">
              <Typography variant="body2" fontWeight={600}>
                Visão consolidada
              </Typography>
            </MenuItem>
          ) : null}
          {stores.map((s) => (
            <MenuItem key={s.storeId} value={s.storeId}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>
                  {s.storeCode} — {s.storeName}
                </span>
                {s.storeId === defaultStoreId ? (
                  <Chip size="small" label="Padrão" variant="outlined" />
                ) : null}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {currentStore && viewMode === 'STORE' ? (
        <Chip
          size="small"
          color="primary"
          variant="outlined"
          label={`Atual: ${currentStore.storeCode}`}
          sx={{ display: { xs: 'none', lg: 'inline-flex' } }}
        />
      ) : null}
      {isConsolidated ? (
        <Chip size="small" color="secondary" label="Consolidado" sx={{ display: { xs: 'none', md: 'inline-flex' } }} />
      ) : null}
    </Stack>
  );
}
