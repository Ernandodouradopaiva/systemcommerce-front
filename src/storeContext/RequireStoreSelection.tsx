import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useCurrentStore } from '@/storeContext/StoreContext';

/** Exige loja selecionada (ou visão consolidada) antes das rotas admin. */
export function RequireStoreSelection() {
  const { needsSelection, loading, isConsolidated } = useCurrentStore();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (needsSelection && !isConsolidated) {
    return <Navigate to="/selecionar-loja" replace />;
  }

  return <Outlet />;
}
