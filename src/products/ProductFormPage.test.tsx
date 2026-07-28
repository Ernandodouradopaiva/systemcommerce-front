import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductFormPage } from '@/products/ProductFormPage';
import { apiOk, pageOk, renderApp } from '@/test/testUtils';
import { ApiClientError } from '@/utils/errors';

vi.mock('@/products/productsApi', () => ({
  productsApi: {
    create: vi.fn(),
    update: vi.fn(),
    getById: vi.fn(),
    list: vi.fn(),
  },
}));

vi.mock('@/categories/categoriesApi', () => ({
  categoriesApi: {
    list: vi.fn(),
  },
}));

import { categoriesApi } from '@/categories/categoriesApi';
import { productsApi } from '@/products/productsApi';

const mockedProducts = vi.mocked(productsApi);
const mockedCategories = vi.mocked(categoriesApi);

describe('ProductFormPage — cadastro', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedCategories.list.mockResolvedValue(
      pageOk([
        {
          id: 'cat-1',
          name: 'Informática',
          description: null,
          parentId: null,
          parentName: null,
          status: 'ACTIVE',
          active: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ]),
    );
  });

  it('cadastra produto e envia payload à API', async () => {
    const user = userEvent.setup({ delay: null });
    mockedProducts.create.mockResolvedValue(
      apiOk({
        id: 'prod-new',
        internalCode: 'INT-1',
        sku: 'SKU-1',
        barcode: null,
        name: 'Teclado',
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
        stockBelowMinimum: false,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/products/new" element={<ProductFormPage mode="create" />} />
        <Route path="/products/:id" element={<div>Detalhe produto</div>} />
      </Routes>,
      '/products/new',
    );

    await screen.findByLabelText(/código interno/i);
    await user.type(screen.getByLabelText(/código interno/i), 'INT-1');
    await user.type(screen.getByLabelText(/^sku$/i), 'SKU-1');
    await user.type(screen.getByLabelText(/nome do produto/i), 'Teclado');

    await user.click(screen.getByLabelText(/categoria/i));
    await user.click(await screen.findByRole('option', { name: /informática/i }));

    await user.click(screen.getByRole('button', { name: /^salvar$/i }));

    await waitFor(() => {
      expect(mockedProducts.create).toHaveBeenCalled();
    });
    expect(mockedProducts.create).toHaveBeenCalledWith(
      expect.objectContaining({
        sku: 'SKU-1',
        name: 'Teclado',
        categoryId: 'cat-1',
      }),
    );

    expect(await screen.findByText('Detalhe produto')).toBeInTheDocument();
  });

  it('trata erro de SKU duplicado da API', async () => {
    const user = userEvent.setup({ delay: null });
    mockedProducts.create.mockRejectedValue(
      new ApiClientError({
        timestamp: '2026-01-01T00:00:00Z',
        status: 409,
        error: 'Conflict',
        code: 'CONFLICT',
        message: 'SKU já está em uso',
        path: '/api/v1/products',
      }),
    );

    renderApp(
      <Routes>
        <Route path="/products/new" element={<ProductFormPage mode="create" />} />
      </Routes>,
      '/products/new',
    );

    await user.type(await screen.findByLabelText(/código interno/i), 'INT-2');
    await user.type(screen.getByLabelText(/^sku$/i), 'SKU-DUP');
    await user.type(screen.getByLabelText(/nome do produto/i), 'Item');
    await user.click(screen.getByLabelText(/categoria/i));
    await user.click(await screen.findByRole('option', { name: /informática/i }));
    await user.click(screen.getByRole('button', { name: /^salvar$/i }));

    expect(await screen.findByText(/sku já está em uso/i)).toBeInTheDocument();
  });
});
