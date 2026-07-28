import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InventoryEntryPage } from '@/inventory/InventoryEntryPage';
import { apiOk, pageOk, renderApp } from '@/test/testUtils';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/inventory/inventoryApi', () => ({
  inventoryApi: {
    registerEntry: vi.fn(),
    list: vi.fn(),
    getBalance: vi.fn(),
  },
}));

vi.mock('@/products/productsApi', () => ({
  productsApi: {
    list: vi.fn(),
  },
}));

vi.mock('@/auth/CanAccess', () => ({
  CanAccess: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { inventoryApi } from '@/inventory/inventoryApi';
import { productsApi } from '@/products/productsApi';

const mockedInventory = vi.mocked(inventoryApi);
const mockedProducts = vi.mocked(productsApi);

describe('InventoryEntryPage — entrada de estoque', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedProducts.list.mockResolvedValue(
      pageOk([
        {
          id: 'prod-1',
          internalCode: 'INT-1',
          sku: 'MS-001',
          barcode: null,
          name: 'Mouse óptico',
          description: null,
          categoryId: 'cat-1',
          categoryName: 'Informática',
          unitOfMeasure: 'UN',
          costPrice: 10,
          salePrice: 50,
          minStock: 1,
          allowNegativeStock: false,
          imageUrl: null,
          status: 'ACTIVE',
          active: true,
          currentStock: 0,
          stockBelowMinimum: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ]),
    );
  });

  it('registra entrada após confirmação e navega para o saldo', async () => {
    const user = userEvent.setup({ delay: null });
    mockedInventory.registerEntry.mockResolvedValue(
      apiOk({
        id: 'mov-1',
        productId: 'prod-1',
        productSku: 'MS-001',
        productName: 'Mouse óptico',
        type: 'ENTRY',
        quantity: 5,
        previousBalance: 0,
        newBalance: 5,
        origin: 'MANUAL',
        originId: null,
        reason: null,
        adjustmentReasonId: null,
        adjustmentReasonCode: null,
        adjustmentReasonDescription: null,
        observation: null,
        userId: 'u1',
        userName: 'Admin',
        createdAt: '2026-01-01T00:00:00Z',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/inventory/entries/new" element={<InventoryEntryPage />} />
        <Route path="/inventory/products/:productId" element={<div>Saldo do produto</div>} />
      </Routes>,
      '/inventory/entries/new',
    );

    await user.click(await screen.findByLabelText(/produto da entrada/i));
    await user.click(await screen.findByRole('option', { name: /ms-001/i }));

    const qty = screen.getByLabelText(/quantidade da entrada/i);
    await user.clear(qty);
    await user.type(qty, '5');

    await user.click(screen.getByRole('button', { name: /continuar/i }));
    expect(await screen.findByText(/confirmar entrada/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /confirmar envio/i }));

    await waitFor(() => {
      expect(mockedInventory.registerEntry).toHaveBeenCalled();
    });
    expect(mockedInventory.registerEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'prod-1',
        futureReturn: false,
      }),
    );

    expect(await screen.findByText('Saldo do produto')).toBeInTheDocument();
  });

  it('exibe erro da API ao falhar a entrada', async () => {
    const user = userEvent.setup({ delay: null });
    mockedInventory.registerEntry.mockRejectedValue(
      new ApiClientError({
        timestamp: '2026-01-01T00:00:00Z',
        status: 422,
        error: 'Unprocessable',
        code: 'BUSINESS_RULE',
        message: 'Produto inativo não recebe entrada',
        path: '/api/v1/inventory/entries',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/inventory/entries/new" element={<InventoryEntryPage />} />
      </Routes>,
      '/inventory/entries/new',
    );

    await user.click(await screen.findByLabelText(/produto da entrada/i));
    await user.click(await screen.findByRole('option', { name: /ms-001/i }));
    await user.click(screen.getByRole('button', { name: /continuar/i }));
    await user.click(await screen.findByRole('button', { name: /confirmar envio/i }));

    expect(await screen.findByText(/produto inativo não recebe entrada/i)).toBeInTheDocument();
  });
});
