import { expect, test } from '@playwright/test';
import { createMockStore, installApiMocks, loginAsAdmin } from './mockApi';

test.describe.configure({ mode: 'serial' });

test.describe('fluxo principal E2E (API mockada)', () => {
  const store = createMockStore();

  test.beforeEach(async ({ page }) => {
    await installApiMocks(page, store);
  });

  test('login redireciona ao dashboard', async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.getByText(/vendas do dia/i)).toBeVisible();
    await expect(page.getByText('Admin E2E')).toBeVisible();
  });

  test('cadastrar cliente', async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole('link', { name: /^clientes$/i }).click();
    await page.getByRole('link', { name: /novo cliente/i }).click();
    await expect(page.getByRole('heading', { name: /novo cliente/i })).toBeVisible();

    await page.getByLabel(/nome completo/i).fill('Cliente E2E');
    await page.getByLabel(/^cpf$/i).fill('52998224725');
    await page.getByLabel(/e-mail/i).fill('cliente.e2e@example.com');
    await page.getByRole('button', { name: /^salvar$/i }).click();

    await expect(page).toHaveURL(/\/customers\/cust-/);
    expect(store.customers).toHaveLength(1);
  });

  test('cadastrar produto', async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole('link', { name: /^produtos$/i }).click();
    await page.getByRole('link', { name: /novo produto/i }).click();

    await page.getByLabel(/código interno/i).fill('INT-E2E');
    await page.getByLabel(/^sku$/i).fill('SKU-E2E');
    await page.getByLabel(/nome do produto/i).fill('Produto E2E');
    await page.getByLabel(/categoria/i).click();
    await page.getByRole('option', { name: /geral/i }).click();
    await page.getByLabel(/preço de venda/i).fill('80');
    await page.getByLabel(/preço de custo/i).fill('40');
    await page.getByRole('button', { name: /^salvar$/i }).click();

    await expect(page).toHaveURL(/\/products\/prod-/);
    expect(store.products).toHaveLength(1);
  });

  test('realizar entrada de estoque', async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole('link', { name: /^estoque$/i }).click();
    await page.getByRole('link', { name: /^entrada$/i }).click();
    await expect(page.getByRole('heading', { name: /entrada de estoque/i })).toBeVisible();

    await page.getByRole('combobox', { name: /produto/i }).click();
    await page.getByRole('option', { name: /sku-e2e/i }).click();
    await page.getByRole('spinbutton', { name: /quantidade da entrada/i }).fill('10');
    await page.getByRole('button', { name: /continuar/i }).click();
    await page.getByRole('button', { name: /confirmar envio/i }).click();

    await expect(page).toHaveURL(/\/inventory\/products\//);
    expect(store.inventoryQty[store.products[0].id]).toBe(10);
  });

  test('criar, confirmar, pagar, dashboard e cancelar venda', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('link', { name: /^vendas$/i }).click();
    await page.getByRole('button', { name: /nova venda/i }).click();
    await expect(page).toHaveURL(/\/sales\/sale-.*\/edit/);

    const customerField = page.getByRole('combobox', { name: /selecionar cliente/i });
    await customerField.click();
    await customerField.fill('Cliente');
    await page.getByRole('option', { name: /cliente e2e/i }).click();

    const productField = page.getByRole('combobox', { name: /^pesquisar produto$/i });
    await productField.click();
    await productField.fill('Produto');
    await page.getByRole('option', { name: /sku-e2e/i }).click();
    await page.getByRole('button', { name: /^incluir$/i }).click();
    await expect(page.getByText(/produto e2e/i).first()).toBeVisible();

    await page.getByRole('button', { name: /confirmar venda/i }).click();
    await page.getByRole('button', { name: /^confirmar$/i }).click();
    await expect(page).toHaveURL(/\/sales\/sale-[^/]+$/);
    expect(store.sales[0].status).toBe('CONFIRMED');

    await page.getByLabel(/valor do pagamento/i).fill(String(store.sales[0].totalAmount || 80));
    await page.getByRole('button', { name: /registrar pagamento/i }).click();
    await expect(page.getByText(/pagamento registrado e confirmado pela api/i)).toBeVisible();
    expect(store.payments).toHaveLength(1);

    await page.getByRole('link', { name: /^início$/i }).click();
    await expect(page.getByText(/vendas do dia/i)).toBeVisible();

    await page.goto(`/sales/${store.sales[0].id}`);
    await page.getByRole('button', { name: /cancelar venda/i }).click();
    await page.getByLabel(/motivo do cancelamento da venda/i).fill('Cancelamento E2E autorizado');
    await page.getByRole('button', { name: /confirmar cancelamento/i }).click();
    await expect(page.getByText(/venda cancelada pela api/i)).toBeVisible();
    expect(store.sales[0].status).toBe('CANCELLED');
  });
});
