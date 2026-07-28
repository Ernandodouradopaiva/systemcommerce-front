import { Backdrop, CircularProgress } from '@mui/material';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type LoadingOverlayContextValue = {
  showLoading: (visible: boolean) => void;
};

const LoadingOverlayContext = createContext<LoadingOverlayContextValue | null>(null);

export function LoadingOverlayProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const showLoading = useCallback((visible: boolean) => {
    setOpen(visible);
  }, []);

  const value = useMemo(() => ({ showLoading }), [showLoading]);

  return (
    <LoadingOverlayContext.Provider value={value}>
      {children}
      <Backdrop open={open} sx={{ zIndex: (theme) => theme.zIndex.modal + 1, color: '#fff' }}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </LoadingOverlayContext.Provider>
  );
}

export function useLoadingOverlay(): LoadingOverlayContextValue {
  const ctx = useContext(LoadingOverlayContext);
  if (!ctx) {
    throw new Error('useLoadingOverlay deve ser usado dentro de LoadingOverlayProvider');
  }
  return ctx;
}
