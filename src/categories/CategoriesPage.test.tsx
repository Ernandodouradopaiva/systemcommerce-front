import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { CategoriesPage } from '@/categories/CategoriesPage';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';

vi.mock('@/categories/categoriesApi', () => ({
  categoriesApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    activate: vi.fn(),
    inactivate: vi.fn(),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { categoriesApi } from '@/categories/categoriesApi';

const mockedApi = vi.mocked(categoriesApi);

function renderList() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter initialEntries={['/categories']}>
            <Routes>
              <Route path="/categories" element={<CategoriesPage />} />
            </Routes>
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.list.mockResolvedValue({
      data: {
        data: [
          {
            id: 'cat-1',
            name: 'Periféricos',
            description: 'Mouses e teclados',
            parentId: 'cat-0',
            parentName: 'Informática',
            status: 'ACTIVE',
            active: true,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        page: { number: 0, size: 10, totalElements: 1, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00Z',
        correlationId: 'test',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista hierarquia e filtra por nome', async () => {
    const user = userEvent.setup();
    renderList();

    await waitFor(() => expect(screen.getByText(/Periféricos/)).toBeInTheDocument());

    await user.type(screen.getByLabelText(/pesquisar categorias/i), 'Perif');
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      const lastCall = mockedApi.list.mock.calls.at(-1)?.[0];
      expect(lastCall?.search).toBe('Perif');
    });
  });
});
