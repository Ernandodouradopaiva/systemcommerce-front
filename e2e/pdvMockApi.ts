import type { Page, Route } from '@playwright/test';
import { PERMISSIONS } from '../src/types/permissions';

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

function ok<T>(data: T) {
  return {
    data,
    timestamp: new Date().toISOString(),
    correlationId: 'e2e-pdv',
  };
}

function asPage<T>(rows: T[]) {
  return {
    data: rows,
    page: { number: 0, size: 50, totalElements: rows.length, totalPages: 1 },
    timestamp: new Date().toISOString(),
    correlationId: 'e2e-pdv',
  };
}

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

type PosSaleState = {
  id: string;
  saleNumber: string;
  status: string;
  version: number;
  customerId: string | null;
  customerName: string | null;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  items: Array<{
    id: string;
    productId: string;
    productSku: string;
    productBarcode: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    lineSubtotal: number;
    lineTotal: number;
  }>;
  payments: Array<{ id: string; method: string; amount: number; status: string; changeAmount?: number }>;
};

export type PdvMockStore = {
  terminalId: string;
  sessionId: string;
  sessionStatus: 'OPEN' | 'CLOSED';
  openingAmount: number;
  supplies: number;
  withdrawals: number;
  stock: number;
  sale: PosSaleState | null;
  suspended: PosSaleState[];
  saleSeq: number;
  customers: Array<{ id: string; name: string; document: string }>;
  auditEvents: Array<{ eventCode: string; outcome: string }>;
  reportsQueried: boolean;
};

export function createPdvMockStore(): PdvMockStore {
  return {
    terminalId: 'term-e2e-1',
    sessionId: 'sess-e2e-1',
    sessionStatus: 'CLOSED',
    openingAmount: 0,
    supplies: 0,
    withdrawals: 0,
    stock: 20,
    sale: null,
    suspended: [],
    saleSeq: 1,
    customers: [{ id: 'cust-pdv-1', name: 'Cliente PDV E2E', document: '52998224725' }],
    auditEvents: [],
    reportsQueried: false,
  };
}

function terminalPayload(store: PdvMockStore) {
  return {
    id: store.terminalId,
    storeId: 'store-1',
    storeCode: 'LOJA-01',
    storeName: 'Loja Centro',
    warehouseId: 'wh-1',
    warehouseCode: 'DEP-01',
    warehouseName: 'Depósito',
    code: 'TERM-01',
    name: 'Caixa E2E',
    terminalNumber: 1,
    status: 'ACTIVE',
    eligibleToOpenCashSession: true,
    active: true,
  };
}

function sessionPayload(store: PdvMockStore) {
  return {
    id: store.sessionId,
    storeId: 'store-1',
    storeCode: 'LOJA-01',
    storeName: 'Loja Centro',
    terminalId: store.terminalId,
    terminalCode: 'TERM-01',
    terminalNumber: 1,
    operatorId: 'u-admin',
    operatorName: 'Admin E2E',
    openedAt: new Date().toISOString(),
    closedAt: store.sessionStatus === 'CLOSED' ? new Date().toISOString() : null,
    openingAmount: store.openingAmount,
    status: store.sessionStatus,
    expectedAmount: store.openingAmount + store.supplies - store.withdrawals,
    countedAmount: null,
    differenceAmount: null,
    openingNotes: null,
    closingNotes: null,
    canStartClosing: store.sessionStatus === 'OPEN',
    canClose: store.sessionStatus === 'OPEN',
    canCancel: true,
    canRegisterMovement: store.sessionStatus === 'OPEN',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function saleResponse(store: PdvMockStore, sale: PosSaleState) {
  return {
    id: sale.id,
    saleNumber: sale.saleNumber,
    customerId: sale.customerId,
    customerName: sale.customerName,
    sellerId: 'u-admin',
    sellerName: 'Admin E2E',
    saleDate: new Date().toISOString(),
    status: sale.status,
    channel: 'POS',
    storeId: 'store-1',
    storeCode: 'LOJA-01',
    terminalId: store.terminalId,
    terminalCode: 'TERM-01',
    cashSessionId: store.sessionId,
    warehouseId: 'wh-1',
    warehouseCode: 'DEP-01',
    subtotal: sale.subtotal,
    discountAmount: sale.discountAmount,
    surchargeAmount: 0,
    freightAmount: 0,
    totalAmount: sale.totalAmount,
    notes: null,
    items: sale.items.map((i) => ({
      ...i,
      description: null,
      lineSubtotal: i.lineSubtotal,
    })),
    canEdit: sale.status === 'DRAFT',
    canConfirm: sale.status === 'DRAFT',
    canCancel: sale.status !== 'CANCELLED',
    canReceivePayment: sale.status === 'DRAFT',
    canSuspend: sale.status === 'DRAFT',
    version: sale.version,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function authPayload() {
  return ok({
    accessToken: 'e2e-access',
    refreshToken: 'e2e-refresh',
    tokenType: 'Bearer',
    expiresIn: 3600,
    refreshExpiresIn: 86400,
    user: {
      id: 'u-admin',
      name: 'Admin E2E',
      email: 'admin@systemcommerce.local',
      login: 'admin',
      roles: ['ADMIN'],
      permissions: ALL_PERMISSIONS,
    },
  });
}

function startSale(store: PdvMockStore): PosSaleState {
  const sale: PosSaleState = {
    id: `sale-pdv-${store.saleSeq++}`,
    saleNumber: `PDV-${store.saleSeq}`,
    status: 'DRAFT',
    version: 1,
    customerId: null,
    customerName: null,
    subtotal: 0,
    discountAmount: 0,
    totalAmount: 0,
    items: [],
    payments: [],
  };
  store.sale = sale;
  return sale;
}

function recalc(sale: PosSaleState) {
  sale.subtotal = sale.items.reduce((a, i) => a + i.lineTotal, 0);
  sale.totalAmount = Math.max(0, sale.subtotal - sale.discountAmount);
  sale.version += 1;
}

/**
 * Mock HTTP do fluxo PDV E2E. Totais/estoque/troco simulam respostas oficiais da API
 * (o front não deve recalcular regras comerciais).
 */
export async function installPdvApiMocks(page: Page, store: PdvMockStore) {
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const path = url.pathname.replace(/\/$/, '');
    const body = (request.postDataJSON?.() as Record<string, unknown> | null) ?? null;

    try {
      if (path.endsWith('/api/v1/auth/login') && method === 'POST') {
        return json(route, authPayload());
      }
      if (path.endsWith('/api/v1/auth/refresh') && method === 'POST') {
        return json(route, authPayload());
      }
      if (path.endsWith('/api/v1/auth/logout') && method === 'POST') {
        return json(route, ok({ ok: true }));
      }
      if (path.endsWith('/api/v1/dashboard') && method === 'GET') {
        return json(
          route,
          ok({
            generatedAt: new Date().toISOString(),
            dayFrom: new Date().toISOString(),
            dayToExclusive: new Date().toISOString(),
            monthFrom: new Date().toISOString(),
            monthToExclusive: new Date().toISOString(),
            salesToday: { totalAmount: 0, count: 0 },
            salesMonth: { totalAmount: 0, count: 0 },
            averageTicketMonth: 0,
            topProducts: [],
            topCustomers: [],
            stockBelowMinimumCount: 0,
            salesByStatus: [],
            salesByPeriod: [],
            receiptsByPaymentMethod: [],
          }),
        );
      }

      if (path.endsWith('/api/v1/pos-terminals/available') && method === 'GET') {
        return json(route, asPage([terminalPayload(store)]));
      }

      if (path.includes('/api/v1/cash-sessions/current') && method === 'GET') {
        if (store.sessionStatus !== 'OPEN') {
          return json(
            route,
            {
              timestamp: new Date().toISOString(),
              status: 404,
              error: 'Not Found',
              code: 'RESOURCE_NOT_FOUND',
              message: 'Nenhuma sessão aberta',
              path,
            },
            404,
          );
        }
        return json(route, ok(sessionPayload(store)));
      }

      if (path.endsWith('/api/v1/cash-sessions/open') && method === 'POST') {
        store.sessionStatus = 'OPEN';
        store.openingAmount = Number(body?.openingAmount ?? 100);
        store.auditEvents.push({ eventCode: 'CASH_OPEN', outcome: 'SUCCESS' });
        return json(route, ok(sessionPayload(store)), 201);
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/start-closing$/) && method === 'POST') {
        const session = { ...sessionPayload(store), status: 'CLOSING' };
        return json(route, ok(session));
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/reconciliation$/) && method === 'GET') {
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        return json(
          route,
          ok({
            sessionId: store.sessionId,
            status: 'OPEN',
            openingAmount: store.openingAmount,
            supplies: store.supplies,
            withdrawals: store.withdrawals,
            salesReceived: 0,
            cancellations: 0,
            refunds: 0,
            byPaymentMethod: [{ method: 'CASH', amount: expected }],
            expectedCash: expected,
            expectedGeneral: expected,
          }),
        );
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/summary$/) && method === 'GET') {
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        return json(
          route,
          ok({
            sessionId: store.sessionId,
            openingAmount: store.openingAmount,
            supplies: store.supplies,
            withdrawals: store.withdrawals,
            salesReceived: 0,
            cancellations: 0,
            refunds: 0,
            expectedCash: expected,
            expectedGeneral: expected,
            countedAmount: null,
            differenceAmount: null,
            byPaymentMethod: [{ method: 'CASH', amount: expected }],
          }),
        );
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/expected-by-method$/) && method === 'GET') {
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        return json(route, ok([{ method: 'CASH', amount: expected }]));
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/conference$/) && method === 'POST') {
        const counted = Number(body?.countedAmount ?? 0);
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        const difference = counted - expected;
        return json(
          route,
          ok({
            sessionId: store.sessionId,
            status: 'CLOSING',
            openingAmount: store.openingAmount,
            supplies: store.supplies,
            withdrawals: store.withdrawals,
            salesReceived: 0,
            cancellations: 0,
            refunds: 0,
            salesCount: 1,
            cancelledSalesCount: 0,
            expectedCash: expected,
            expectedGeneral: expected,
            countedAmount: counted,
            differenceAmount: difference,
            requiresJustification: difference !== 0,
            byPaymentMethod: [
              {
                method: 'CASH',
                expectedAmount: expected,
                countedAmount: counted,
                differenceAmount: difference,
              },
            ],
          }),
        );
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/closing-receipt$/) && method === 'GET') {
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        return json(
          route,
          ok({
            sessionId: store.sessionId,
            storeCode: 'LOJA-01',
            storeName: 'Loja Centro',
            terminalCode: 'TERM-01',
            terminalNumber: 1,
            operatorName: 'Admin E2E',
            openedAt: new Date().toISOString(),
            closedAt: new Date().toISOString(),
            status: 'CLOSED',
            openingAmount: store.openingAmount,
            supplies: store.supplies,
            withdrawals: store.withdrawals,
            salesReceived: 0,
            cancellations: 0,
            refunds: 0,
            salesCount: 1,
            cancelledSalesCount: 0,
            expectedCash: expected,
            expectedGeneral: expected,
            countedAmount: expected - 5,
            differenceAmount: -5,
            closingNotes: 'diferença',
            byPaymentMethod: [],
          }),
        );
      }

      if (path.endsWith('/api/v1/pos/receipts') && method === 'GET') {
        const type = url.searchParams.get('type');
        // Sem comprovante automático no mock — fecha diálogos e segue o fluxo
        if (type === 'OPENING' || type === 'CASH_SUPPLY' || type === 'CASH_WITHDRAWAL' || type === 'SESSION_CLOSE') {
          return json(
            route,
            {
              timestamp: new Date().toISOString(),
              status: 404,
              error: 'Not Found',
              code: 'RESOURCE_NOT_FOUND',
              message: `Comprovante ${type} não disponível no mock E2E`,
              path,
            },
            404,
          );
        }
        return json(
          route,
          ok({
            type: type ?? 'SALE',
            title: 'Comprovante',
            nonFiscal: true,
            documentDisclaimer: 'DOCUMENTO NÃO FISCAL',
            footerMessage: 'Obrigado',
            issuedAt: new Date().toISOString(),
            suggestedLayout: 'THERMAL_80',
            reprint: false,
            items: [],
            payments: [],
            totals: {
              subtotal: 0,
              discountTotal: 0,
              total: 0,
              confirmedPaid: 0,
              balanceDue: 0,
              changeTotal: 0,
            },
          }),
        );
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+\/close$/) && method === 'POST') {
        const counted = Number(body?.countedAmount ?? 0);
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        store.sessionStatus = 'CLOSED';
        const closed = {
          ...sessionPayload(store),
          countedAmount: counted,
          expectedAmount: expected,
          differenceAmount: counted - expected,
          status: 'CLOSED',
        };
        store.auditEvents.push({ eventCode: 'CASH_CLOSE', outcome: 'SUCCESS' });
        return json(route, ok(closed));
      }

      if (path.match(/\/api\/v1\/cash-sessions\/[^/]+$/) && method === 'GET') {
        return json(route, ok(sessionPayload(store)));
      }

      if (path.endsWith('/api/v1/cash-movements/reasons') && method === 'GET') {
        return json(
          route,
          ok([
            {
              id: 'reason-supply',
              code: 'SUPPLY',
              description: 'Fundo de troco',
              appliesTo: 'SUPPLY',
              active: true,
            },
            {
              id: 'reason-withdraw',
              code: 'WITHDRAW',
              description: 'Cofre',
              appliesTo: 'WITHDRAWAL',
              active: true,
            },
          ]),
        );
      }

      if (path.match(/\/api\/v1\/cash-movements\/physical-balance$/) && method === 'GET') {
        const expected = store.openingAmount + store.supplies - store.withdrawals;
        return json(
          route,
          ok({
            sessionId: store.sessionId,
            expectedPhysicalCash: expected,
            opening: store.openingAmount,
            supplies: store.supplies,
            withdrawals: store.withdrawals,
            cashSales: 0,
            cashRefunds: 0,
            adjustmentsNet: 0,
          }),
        );
      }

      if (path.endsWith('/api/v1/cash-movements/supply') && method === 'POST') {
        const amount = Number(body?.amount ?? 0);
        store.supplies += amount;
        store.auditEvents.push({ eventCode: 'CASH_SUPPLY', outcome: 'SUCCESS' });
        return json(
          route,
          ok({
            id: `mov-s-${store.supplies}`,
            cashSessionId: store.sessionId,
            type: 'SUPPLY',
            amount,
            status: 'CONFIRMED',
            occurredAt: new Date().toISOString(),
          }),
          201,
        );
      }

      if (path.endsWith('/api/v1/cash-movements/withdrawal') && method === 'POST') {
        const amount = Number(body?.amount ?? 0);
        store.withdrawals += amount;
        store.auditEvents.push({ eventCode: 'CASH_WITHDRAWAL', outcome: 'SUCCESS' });
        return json(
          route,
          ok({
            id: `mov-w-${store.withdrawals}`,
            cashSessionId: store.sessionId,
            type: 'WITHDRAWAL',
            amount,
            status: 'CONFIRMED',
            occurredAt: new Date().toISOString(),
          }),
          201,
        );
      }

      if (path.endsWith('/api/v1/pos/sales') && method === 'POST') {
        const sale = startSale(store);
        return json(route, ok(saleResponse(store, sale)), 201);
      }

      if (path.endsWith('/api/v1/pos/sales/current') && method === 'GET') {
        if (!store.sale || store.sale.status === 'PAID' || store.sale.status === 'CANCELLED') {
          return json(
            route,
            {
              timestamp: new Date().toISOString(),
              status: 404,
              error: 'Not Found',
              code: 'RESOURCE_NOT_FOUND',
              message: 'Nenhuma venda atual',
              path,
            },
            404,
          );
        }
        return json(route, ok(saleResponse(store, store.sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/items\/by-barcode$/) && method === 'POST') {
        const sale = store.sale!;
        const qty = Number(body?.quantity ?? 1);
        const unit = 50;
        const item = {
          id: `item-${sale.items.length + 1}`,
          productId: 'prod-e2e',
          productSku: 'SKU-E2E-PDV',
          productBarcode: String(body?.barcode ?? '7891000100015'),
          productName: 'Produto PDV E2E',
          quantity: qty,
          unitPrice: unit,
          discountAmount: 0,
          lineSubtotal: unit * qty,
          lineTotal: unit * qty,
        };
        sale.items.push(item);
        recalc(sale);
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/items\/[^/]+\/quantity$/) && method === 'PUT') {
        const sale = store.sale!;
        const item = sale.items[0];
        const qty = Number(body?.quantity ?? 1);
        item.quantity = qty;
        item.lineSubtotal = item.unitPrice * qty;
        item.lineTotal = item.lineSubtotal;
        recalc(sale);
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/customer$/) && method === 'POST') {
        const sale = store.sale!;
        const cust = store.customers[0];
        sale.customerId = cust.id;
        sale.customerName = cust.name;
        sale.version += 1;
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/items\/[^/]+\/discount$/) && method === 'POST') {
        const sale = store.sale!;
        const discount = Number(body?.discountAmount ?? 0);
        const item = sale.items[0];
        if (item) {
          item.discountAmount = discount;
          item.lineTotal = Math.max(0, item.lineSubtotal - discount);
        }
        recalc(sale);
        sale.discountAmount = sale.items.reduce((a, i) => a + i.discountAmount, 0);
        sale.totalAmount = Math.max(0, sale.subtotal - sale.discountAmount);
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/discount$/) && method === 'POST') {
        const sale = store.sale!;
        sale.discountAmount = Number(body?.discountAmount ?? body?.amount ?? 0);
        recalc(sale);
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/suspend$/) && method === 'POST') {
        const sale = store.sale!;
        sale.status = 'SUSPENDED';
        store.suspended.push({ ...sale, items: [...sale.items], payments: [...sale.payments] });
        store.sale = startSale(store);
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.match(/\/api\/v1\/pos\/suspended-sales\/[^/]+\/resume$/) && method === 'POST') {
        const id = path.split('/')[5];
        const found = store.suspended.find((s) => s.id === id) ?? store.suspended[0];
        found.status = 'DRAFT';
        found.version += 1;
        store.sale = found;
        store.suspended = store.suspended.filter((s) => s.id !== found.id);
        return json(route, ok(saleResponse(store, found)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/resume$/) && method === 'POST') {
        const id = path.split('/')[5];
        const found = store.suspended.find((s) => s.id === id) ?? store.suspended[0];
        found.status = 'DRAFT';
        found.version += 1;
        store.sale = found;
        store.suspended = store.suspended.filter((s) => s.id !== found.id);
        return json(route, ok(saleResponse(store, found)));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+$/) && method === 'GET') {
        const id = path.split('/').pop()!;
        const sale =
          store.sale?.id === id
            ? store.sale
            : store.suspended.find((s) => s.id === id) ?? store.sale!;
        return json(route, ok(saleResponse(store, sale)));
      }

      if (path.endsWith('/api/v1/pos/suspended-sales') && method === 'GET') {
        return json(
          route,
          asPage(
            store.suspended.map((s) => ({
              id: s.id,
              saleNumber: s.saleNumber,
              storeId: 'store-1',
              storeCode: 'LOJA-01',
              storeName: 'Loja Centro',
              terminalId: store.terminalId,
              terminalCode: 'TERM-01',
              terminalNumber: 1,
              operatorId: 'u-admin',
              operatorName: 'Admin E2E',
              suspendedById: 'u-admin',
              suspendedByName: 'Admin E2E',
              customerId: s.customerId,
              customerName: s.customerName,
              totalAmount: s.totalAmount,
              itemCount: s.items.length,
              suspendedAt: new Date().toISOString(),
              suspendExpiresAt: null,
              expired: false,
              remainingSeconds: 3600,
              suspendReason: 'cliente saiu',
              editLockOwnerId: null,
              editLockOwnerName: null,
              locked: false,
              lockedByOther: false,
              version: s.version,
            })),
          ),
        );
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/payments\/balance$/) && method === 'GET') {
        const sale = store.sale!;
        const paid = sale.payments.reduce((a, p) => a + p.amount, 0);
        return json(
          route,
          ok({
            saleId: sale.id,
            saleNumber: sale.saleNumber,
            saleStatus: sale.status,
            saleTotal: sale.totalAmount,
            confirmedPaid: paid,
            balanceDue: Math.max(0, sale.totalAmount - paid),
          }),
        );
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/payments$/) && method === 'GET') {
        return json(route, ok(store.sale?.payments ?? []));
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/payments$/) && method === 'POST') {
        const sale = store.sale!;
        const amount = Number(body?.amount ?? 0);
        const tendered = body?.tenderedAmount != null ? Number(body.tenderedAmount) : amount;
        const change = Math.max(0, tendered - amount);
        const payment = {
          id: `pay-${sale.payments.length + 1}`,
          method: String(body?.method ?? 'CASH'),
          amount,
          status: 'CONFIRMED',
          changeAmount: change,
        };
        sale.payments.push(payment);
        return json(route, ok({ ...payment, saleId: sale.id, appliedAmount: amount }), 201);
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/finalize-status$/) && method === 'GET') {
        const sale = store.sale!;
        const paid = sale.payments.reduce((a, p) => a + p.amount, 0);
        const due = Math.max(0, sale.totalAmount - paid);
        return json(
          route,
          ok({
            readyToFinalize: due <= 0 && sale.payments.length > 0,
            finalized: sale.status === 'PAID',
            balanceDue: due,
            saleTotal: sale.totalAmount,
            message: due <= 0 ? 'Pronto para finalizar' : 'Saldo pendente',
          }),
        );
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/finalize$/) && method === 'POST') {
        const sale = store.sale!;
        sale.status = 'PAID';
        store.stock -= sale.items.reduce((a, i) => a + i.quantity, 0);
        store.auditEvents.push({ eventCode: 'SALE_FINALIZE', outcome: 'SUCCESS' });
        return json(
          route,
          ok({
            sale: saleResponse(store, sale),
            total: sale.totalAmount,
            balanceDue: 0,
            changeTotal: sale.payments.reduce((a, p) => a + (p.changeAmount ?? 0), 0),
            status: 'PAID',
            receiptNumber: sale.saleNumber,
            printData: {
              type: 'SALE',
              title: 'Comprovante de venda',
              nonFiscal: true,
              documentDisclaimer: 'DOCUMENTO NÃO FISCAL',
              footerMessage: 'Obrigado',
              issuedAt: new Date().toISOString(),
              suggestedLayout: 'THERMAL_80',
              reprint: false,
              items: sale.items,
              payments: sale.payments,
              sale: { id: sale.id, saleNumber: sale.saleNumber, status: 'PAID' },
              totals: {
                subtotal: sale.subtotal,
                discountTotal: sale.discountAmount,
                total: sale.totalAmount,
                confirmedPaid: sale.totalAmount,
                balanceDue: 0,
                changeTotal: 0,
              },
            },
          }),
        );
      }

      if (path.match(/\/api\/v1\/pos\/sales\/[^/]+\/change$/) && method === 'GET') {
        return json(route, ok({ changeAmount: 10, tenderedAmount: 100, appliedAmount: 90 }));
      }

      if (path.endsWith('/api/v1/pos/receipts/print') && method === 'POST') {
        return json(route, ok({ printLogId: 'print-1', reprint: false, title: 'Comprovante' }), 201);
      }

      if (path.endsWith('/api/v1/customers') && method === 'GET') {
        return json(
          route,
          asPage(
            store.customers.map((c) => ({
              id: c.id,
              type: 'PF',
              name: c.name,
              tradeName: null,
              document: c.document,
              status: 'ACTIVE',
              active: true,
              email: null,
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
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })),
          ),
        );
      }

      if (path.endsWith('/api/v1/pos/audit-logs') && method === 'GET') {
        return json(route, asPage(store.auditEvents.map((e, i) => ({ id: `aud-${i}`, ...e }))));
      }

      if (path.includes('/api/v1/pos/reports') && method === 'GET') {
        store.reportsQueried = true;
        return json(route, asPage([{ key: 'LOJA-01', totalAmount: 90, count: 1 }]));
      }

      if (path.includes('/api/v1/pos/dashboard') && method === 'GET') {
        return json(
          route,
          ok({
            salesToday: { count: 1, totalAmount: 90 },
            openCashSessions: store.sessionStatus === 'OPEN' ? 1 : 0,
            salesByHour: [],
            paymentsByMethod: [],
          }),
        );
      }

      if (method === 'GET') {
        return json(route, asPage([]));
      }
      return json(
        route,
        {
          timestamp: new Date().toISOString(),
          status: 404,
          error: 'Not Found',
          code: 'NOT_FOUND',
          message: `E2E PDV mock sem rota: ${method} ${path}`,
          path,
        },
        404,
      );
    } catch (error) {
      return json(
        route,
        {
          timestamp: new Date().toISOString(),
          status: 500,
          error: 'Error',
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'mock error',
          path,
        },
        500,
      );
    }
  });
}

export async function loginAsAdmin(page: Page) {
  await page.goto('/login');
  await page.getByLabel(/login ou e-mail/i).fill('admin');
  await page.getByLabel(/^senha$/i).fill('Admin@123');
  await page.getByRole('button', { name: /entrar/i }).click();
  await page.waitForURL(/\/dashboard/);
}
