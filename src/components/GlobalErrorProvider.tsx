import { Alert, Snackbar } from '@mui/material';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiClientError } from '@/utils/errors';
import { resolveDomainErrorMessage } from '@/utils/domainErrors';

type GlobalErrorContextValue = {
  showError: (error: unknown) => void;
  showMessage: (message: string, severity?: 'error' | 'warning' | 'info' | 'success') => void;
};

const GlobalErrorContext = createContext<GlobalErrorContextValue | null>(null);

type ToastState = {
  open: boolean;
  message: string;
  severity: 'error' | 'warning' | 'info' | 'success';
};

export function GlobalErrorProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>({
    open: false,
    message: '',
    severity: 'error',
  });

  const showMessage = useCallback(
    (message: string, severity: ToastState['severity'] = 'error') => {
      setToast({ open: true, message, severity });
    },
    [],
  );

  const showError = useCallback(
    (error: unknown) => {
      const message = resolveDomainErrorMessage(error);
      const severity =
        error instanceof ApiClientError && error.status >= 500 ? 'error' : 'warning';
      showMessage(message, severity);
    },
    [showMessage],
  );

  const value = useMemo(() => ({ showError, showMessage }), [showError, showMessage]);

  return (
    <GlobalErrorContext.Provider value={value}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={() => setToast((current) => ({ ...current, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((current) => ({ ...current, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </GlobalErrorContext.Provider>
  );
}

export function useGlobalError(): GlobalErrorContextValue {
  const ctx = useContext(GlobalErrorContext);
  if (!ctx) {
    throw new Error('useGlobalError deve ser usado dentro de GlobalErrorProvider');
  }
  return ctx;
}
