import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { AuthProvider } from '@/auth/AuthContext';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { LoadingOverlayProvider } from '@/components/LoadingOverlay';
import { StoreProvider } from '@/storeContext/StoreContext';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 30_000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <GlobalErrorProvider>
          <LoadingOverlayProvider>
            <AuthProvider>
              <StoreProvider>{children}</StoreProvider>
            </AuthProvider>
          </LoadingOverlayProvider>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
