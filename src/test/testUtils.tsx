import type { ReactElement, ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';

export function apiOk<T>(data: T) {
  return {
    data: { data, timestamp: '2026-01-01T00:00:00Z', correlationId: 'test' },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  };
}

export function pageOk<T>(rows: T[]) {
  return {
    data: {
      data: rows,
      page: { number: 0, size: 20, totalElements: rows.length, totalPages: 1 },
      timestamp: '2026-01-01T00:00:00Z',
      correlationId: 'test',
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as never,
  };
}

export function renderApp(ui: ReactElement, initialPath = '/') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

/** CanAccess passa tudo — útil quando o foco é o fluxo da página. */
export function PassThrough({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
