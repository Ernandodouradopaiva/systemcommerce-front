import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { EmployeesPage } from '@/employees/EmployeesPage';
import type { AccessibleStore } from '@/storeContext/types';

vi.mock('@/employees/employeesApi', () => ({
  employeesApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    linkUser: vi.fn(),
    listAssignments: vi.fn(),
    listActingStores: vi.fn(),
    createAssignment: vi.fn(),
    updateAssignment: vi.fn(),
    endAssignment: vi.fn(),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const mockStore: AccessibleStore = {
  storeId: 'store-1',
  storeCode: 'LJ01',
  storeName: 'Loja Centro',
  defaultStore: true,
  organizationId: 'org-1',
  active: true,
  allowsSales: true,
  allowsPos: true,
};

vi.mock('@/storeContext/StoreContext', () => ({
  useCurrentStore: () => ({
    stores: [mockStore],
    currentStore: mockStore,
    currentStoreId: 'store-1',
    currentOrganizationId: 'org-1',
    defaultStoreId: 'store-1',
    viewMode: 'STORE',
    isConsolidated: false,
    loading: false,
    error: null,
    needsSelection: false,
    canUseConsolidated: false,
    switchStore: vi.fn(),
    setConsolidatedView: vi.fn(),
    refreshStores: vi.fn(),
    dirtyFormGuard: () => false,
    setDirtyForm: vi.fn(),
  }),
}));

import { employeesApi } from '@/employees/employeesApi';

const mockedApi = vi.mocked(employeesApi);

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter initialEntries={['/employees']}>
            <Routes>
              <Route path="/employees" element={<EmployeesPage />} />
            </Routes>
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('EmployeesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.list.mockResolvedValue({
      data: {
        data: [
          {
            id: 'emp-1',
            organizationId: 'org-1',
            registrationNumber: '0001',
            name: 'Ana Profissional',
            status: 'ACTIVE',
            jobTitle: 'Vendedora',
            userLogin: 'ana.login',
            canSell: true,
            active: true,
          },
        ],
        page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00Z',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista profissionais e filtra por loja ativa', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('Ana Profissional')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/LJ01.*Loja Centro/);

    await user.type(screen.getByLabelText(/pesquisar profissionais/i), 'Ana');
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      expect(mockedApi.list).toHaveBeenCalled();
      const lastCall = mockedApi.list.mock.calls.at(-1)?.[0];
      expect(lastCall?.search).toBe('Ana');
      expect(lastCall?.storeId).toBe('store-1');
    });
  });
});
