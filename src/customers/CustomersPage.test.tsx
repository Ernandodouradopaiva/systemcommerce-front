import type { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/app/theme';
import { GlobalErrorProvider } from '@/components/GlobalErrorProvider';
import { CustomersPage } from '@/customers/CustomersPage';
import { CustomerFormFields } from '@/customers/CustomerFormFields';
import { emptyCustomerForm, type CustomerFormValues } from '@/customers/customerFormSchema';
import { useForm } from 'react-hook-form';

vi.mock('@/customers/customersApi', () => ({
  customersApi: {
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

import { customersApi } from '@/customers/customersApi';

const mockedApi = vi.mocked(customersApi);

function renderList() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <GlobalErrorProvider>
          <MemoryRouter initialEntries={['/customers']}>
            <Routes>
              <Route path="/customers" element={<CustomersPage />} />
            </Routes>
          </MemoryRouter>
        </GlobalErrorProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('CustomersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.list.mockResolvedValue({
      data: {
        data: [
          {
            id: 'c1',
            type: 'PF',
            name: 'Maria Silva',
            tradeName: null,
            document: '52998224725',
            stateRegistration: null,
            email: 'maria@example.com',
            phone: null,
            mobile: null,
            birthDate: null,
            notes: null,
            status: 'ACTIVE',
            active: true,
            zipCode: null,
            street: null,
            number: null,
            complement: null,
            district: null,
            city: 'São Paulo',
            state: 'SP',
            classification: null,
            registrationOrigin: 'ERP',
            commercialNotes: null,
            creditLimit: 0,
            delinquencyIndicator: false,
            blockedAt: null,
            blockedReason: null,
            allowQuoteWhenBlocked: true,
            municipalRegistration: null,
            usableForSale: true,
            usableForQuote: true,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        page: { number: 0, size: 10, totalElements: 1, totalPages: 1 },
        timestamp: '2026-01-01T00:00:00Z',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as never,
    });
  });

  it('lista clientes e permite filtrar', async () => {
    const user = userEvent.setup();
    renderList();

    expect(await screen.findByText('Maria Silva')).toBeInTheDocument();
    expect(screen.getByText('529.982.247-25')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/pesquisar clientes/i), 'Maria');
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      expect(mockedApi.list).toHaveBeenCalled();
      const lastCall = mockedApi.list.mock.calls.at(-1)?.[0];
      expect(lastCall?.search).toBe('Maria');
    });
  });
});

describe('CustomerFormFields', () => {
  function FormHarness() {
    const {
      register,
      control,
      watch,
      setValue,
      formState: { errors },
    } = useForm<CustomerFormValues>({
      defaultValues: emptyCustomerForm,
    });

    return (
      <ThemeProvider theme={appTheme}>
        <CustomerFormFields
          register={register}
          control={control}
          errors={errors}
          watch={watch}
          setValue={setValue}
        />
      </ThemeProvider>
    );
  }

  it('adapta rótulos para pessoa jurídica', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FormHarness />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText(/nome completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^cpf$/i)).toBeInTheDocument();

    await user.click(screen.getByLabelText(/tipo de pessoa/i));
    await user.click(await screen.findByRole('option', { name: /pessoa jurídica/i }));

    expect(await screen.findByLabelText(/razão social/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^cnpj$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/inscrição estadual/i)).toBeInTheDocument();
  });
});
