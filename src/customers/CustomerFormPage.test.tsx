import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CustomerFormPage } from '@/customers/CustomerFormPage';
import { apiOk, renderApp } from '@/test/testUtils';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/customers/customersApi', () => ({
  customersApi: {
    create: vi.fn(),
    update: vi.fn(),
    getById: vi.fn(),
    list: vi.fn(),
  },
}));

import { customersApi } from '@/customers/customersApi';

const mockedApi = vi.mocked(customersApi);

describe('CustomerFormPage — cadastro', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cadastra cliente PF e envia payload à API', async () => {
    const user = userEvent.setup({ delay: null });
    mockedApi.create.mockResolvedValue(
      apiOk({
        id: 'c-new',
        type: 'PF',
        name: 'Ana Teste',
        tradeName: null,
        document: '52998224725',
        status: 'ACTIVE',
        active: true,
        email: 'ana@example.com',
        phone: null,
        mobile: null,
        birthDate: null,
        notes: null,
        stateRegistration: null,
        zipCode: null,
        street: null,
        number: null,
        complement: null,
        district: null,
        city: null,
        state: null,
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
      }),
    );

    renderApp(
      <Routes>
        <Route path="/customers/new" element={<CustomerFormPage mode="create" />} />
        <Route path="/customers/:id" element={<div>Detalhe cliente</div>} />
      </Routes>,
      '/customers/new',
    );

    await user.type(screen.getByLabelText(/nome completo/i), 'Ana Teste');
    await user.type(screen.getByLabelText(/^cpf$/i), '52998224725');
    await user.type(screen.getByLabelText(/e-mail/i), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: /^salvar$/i }));

    await waitFor(() => {
      expect(mockedApi.create).toHaveBeenCalled();
    });
    expect(mockedApi.create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'PF',
        name: 'Ana Teste',
        document: '52998224725',
      }),
    );

    expect(await screen.findByText('Detalhe cliente')).toBeInTheDocument();
  });

  it('exibe erro de negócio da API no formulário', async () => {
    const user = userEvent.setup({ delay: null });
    mockedApi.create.mockRejectedValue(
      new ApiClientError({
        timestamp: '2026-01-01T00:00:00Z',
        status: 409,
        error: 'Conflict',
        code: 'CONFLICT',
        message: 'CPF/CNPJ já cadastrado',
        path: '/api/v1/customers',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/customers/new" element={<CustomerFormPage mode="create" />} />
      </Routes>,
      '/customers/new',
    );

    await user.type(screen.getByLabelText(/nome completo/i), 'Duplicado');
    await user.type(screen.getByLabelText(/^cpf$/i), '52998224725');
    await user.click(screen.getByRole('button', { name: /^salvar$/i }));

    expect(await screen.findByText(/já cadastrado/i)).toBeInTheDocument();
  });
});
