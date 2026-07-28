import { expect, test } from '@playwright/test';
import { createPdvMockStore, installPdvApiMocks, loginAsAdmin } from './pdvMockApi';

test.describe.configure({ mode: 'serial' });

/**
 * Fluxo E2E PDV (API mockada) — Prompt 50.
 * Regras comerciais oficiais permanecem na API (cobertas por PosFullFlowModuleTest).
 * Aqui validamos integração UI → HTTP e ausência de conclusão offline/local.
 */
test.describe('fluxo PDV E2E', () => {
  const store = createPdvMockStore();

  test.beforeEach(async ({ page }) => {
    await installPdvApiMocks(page, store);
  });

  test('autenticar, abrir caixa, vender, pagar, sangria, fechar e consultar relatório/auditoria', async ({
    page,
  }) => {
    await loginAsAdmin(page);

    // Abrir caixa pela tela dedicada
    await page.goto('/pdv/caixa/abertura');
    await expect(page.getByTestId('cash-open-form')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('cash-open-amount').fill('100');
    await page.getByTestId('cash-open-confirm').click();
    await expect(page).toHaveURL(/\/pdv\/?$/, { timeout: 15_000 });
    await expect(page.getByTestId('pos-barcode-form')).toBeVisible({ timeout: 15_000 });
    // Aguarda rascunho iniciado pela API (habilita ações)
    await expect(page.getByRole('button', { name: /f9 suprimento/i })).toBeEnabled({ timeout: 15_000 });
    expect(store.sessionStatus).toBe('OPEN');
    expect(store.openingAmount).toBe(100);

    // Suprimento
    await page.getByRole('button', { name: /f9 suprimento/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel(/valor/i).fill('50');
    const reasonSelect = page.getByLabel(/motivo/i);
    if (await reasonSelect.isVisible()) {
      await reasonSelect.click();
      await page.getByRole('option').first().click();
    }
    await page.getByTestId('pos-cash-confirm').click();
    await expect.poll(() => store.supplies).toBe(50);
    // Fecha comprovante de movimento se aberto
    const closeAfterSupply = page.getByRole('button', { name: /^fechar$/i });
    if (await closeAfterSupply.isVisible().catch(() => false)) {
      await closeAfterSupply.click();
    }
    await expect(page.getByTestId('pos-barcode-form')).toBeVisible();

    // Incluir produto por código
    const barcode = page.getByLabel(/código de barras/i);
    await barcode.fill('7891000100015');
    await barcode.press('Enter');
    await expect(page.getByText(/produto pdv e2e/i).first()).toBeVisible();
    expect(store.sale?.items.length).toBe(1);
    expect(store.sale?.totalAmount).toBe(50);

    // Alterar quantidade
    await page.getByText(/produto pdv e2e/i).first().click();
    await page.getByRole('button', { name: /f4 qtd/i }).click();
    const qtyDialog = page.getByRole('dialog');
    await qtyDialog.getByRole('textbox').fill('2');
    await qtyDialog.getByRole('button', { name: /confirmar/i }).click();
    await expect(page.getByTestId('pos-summary')).toContainText(/100/);
    expect(store.sale?.items[0]?.quantity).toBe(2);

    // Identificar cliente
    await page.getByRole('button', { name: /^cliente$/i }).click();
    await page.getByLabel(/nome ou documento/i).fill('Cliente');
    await page.getByText(/cliente pdv e2e/i).click();
    await expect(page.getByText(/cliente pdv e2e/i).first()).toBeVisible();
    expect(store.sale?.customerId).toBe('cust-pdv-1');

    // Desconto autorizado (valor enviado à API — total oficial volta da API)
    await page.getByRole('button', { name: /f5 desconto/i }).click();
    const discDialog = page.getByRole('dialog');
    await discDialog.getByRole('textbox').fill('10');
    await discDialog.getByRole('button', { name: /confirmar/i }).click();
    await expect.poll(() => store.sale?.discountAmount ?? 0).toBeGreaterThan(0);
    await expect(page.getByTestId('pos-summary')).toContainText(/90|10/);

    // Suspender e recuperar
    await page.getByRole('button', { name: /f6 suspender/i }).click();
    await expect(page.getByRole('heading', { name: /suspender/i })).toBeVisible();
    await page.getByLabel(/motivo/i).fill('cliente saiu');
    await page.getByRole('button', { name: /^suspender$/i }).click();
    await expect.poll(() => store.suspended.length).toBe(1);

    await page.getByRole('button', { name: /f7 recuperar/i }).click();
    await expect(page.getByTestId('pos-suspended-list')).toBeVisible();
    await page.getByRole('button', { name: /^recuperar$/i }).first().click();
    await expect(page.getByText(/produto pdv e2e/i).first()).toBeVisible();
    expect(store.sale?.status).toBe('DRAFT');

    const stockBefore = store.stock;

    // Pagamento múltiplo (PIX + dinheiro) e finalização
    await page.getByRole('button', { name: /f10 receber/i }).click();
    await expect(page.getByTestId('pos-receive-dialog')).toBeVisible();

    await page.getByLabel(/^forma$/i).click();
    await page.getByRole('option', { name: /pix/i }).click();
    await page.getByTestId('pos-receive-amount').fill('40');
    await page.getByTestId('pos-receive-add').click();
    await expect.poll(() => store.sale?.payments.length ?? 0).toBe(1);

    await page.getByLabel(/^forma$/i).click();
    await page.getByRole('option', { name: /dinheiro/i }).click();
    await page.getByTestId('pos-receive-amount').fill('50');
    await page.getByTestId('pos-receive-tendered').fill('50');
    await page.getByTestId('pos-receive-add').click();
    await expect.poll(() => store.sale?.payments.length ?? 0).toBe(2);

    await expect(page.getByTestId('pos-receive-finalize')).toBeEnabled();
    await page.getByTestId('pos-receive-finalize').click();
    await expect(page.getByTestId('receipt-preview').or(page.getByText(/comprovante/i))).toBeVisible({
      timeout: 10_000,
    });
    expect(store.stock).toBe(stockBefore - 2);

    // Fechar preview se aberto
    const closeReceipt = page.getByRole('button', { name: /fechar/i });
    if (await closeReceipt.isVisible()) {
      await closeReceipt.click();
    }

    // Sangria
    await page.getByRole('button', { name: /f8 sangria/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel(/valor/i).fill('20');
    const withdrawReason = page.getByLabel(/motivo/i);
    if (await withdrawReason.isVisible()) {
      await withdrawReason.click();
      await page.getByRole('option').first().click();
    }
    await page.getByTestId('pos-cash-confirm').click();
    await expect.poll(() => store.withdrawals).toBe(20);
    const closeAfterWithdraw = page.getByRole('button', { name: /^fechar$/i });
    if (await closeAfterWithdraw.isVisible().catch(() => false)) {
      await closeAfterWithdraw.click();
    }

    // Fechar caixa com diferença
    await page.getByRole('link', { name: /fechar caixa/i }).click();
    await expect(page).toHaveURL(/\/pdv\/caixa\/fechamento/);
    await expect(page.getByTestId('cash-close-summary')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /informar contagem/i }).click();
    const expected = store.openingAmount + store.supplies - store.withdrawals;
    await page.getByTestId('cash-count-CASH').fill(String(expected - 5));
    await page.getByRole('button', { name: /enviar conferência/i }).click();
    await expect(page.getByTestId('cash-close-conference')).toBeVisible();
    const needsJustification = await page.getByRole('button', { name: /informar justificativa/i }).isVisible();
    if (needsJustification) {
      await page.getByRole('button', { name: /informar justificativa/i }).click();
      await page.getByTestId('cash-close-notes').fill('diferença de caixa E2E');
    }
    await page.getByRole('button', { name: /concluir fechamento/i }).click();
    await expect.poll(() => store.sessionStatus).toBe('CLOSED');

    // Relatório e auditoria
    await page.goto('/pdv/relatorios');
    await expect(page.getByTestId('pos-reports-page')).toBeVisible();
    await expect.poll(() => store.reportsQueried).toBe(true);

    await page.goto('/pdv/auditoria');
    await expect(page.getByTestId('pos-audit-page')).toBeVisible();
    expect(store.auditEvents.some((e) => e.eventCode === 'CASH_OPEN')).toBe(true);
    expect(store.auditEvents.some((e) => e.eventCode === 'SALE_FINALIZE')).toBe(true);
  });
});
