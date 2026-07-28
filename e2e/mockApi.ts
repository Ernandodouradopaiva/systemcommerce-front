import type { Page, Route } from '@playwright/test';
import { PERMISSIONS } from '../src/types/permissions';

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

type Customer = {
  id: string;
  type: 'PF' | 'PJ';
  name: string;
  tradeName: string | null;
  document: string;
  status: string;
  active: boolean;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  birthDate: string | null;
  notes: string | null;
  stateRegistration: string | null;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  createdAt: string;
  updatedAt: string;
};

type Product = {
  id: string;
  internalCode: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  categoryId: string;
  categoryName: string;
  unitOfMeasure: string;
  costPrice: number;
  salePrice: number;
  minStock: number;
  allowNegativeStock: boolean;
  imageUrl: string | null;
  status: string;
  active: boolean;
  currentStock: number;
  createdAt: string;
  updatedAt: string;
};

type Sale = {
  id: string;
  saleNumber: string;
  customerId: string | null;
  customerName: string | null;
  sellerId: string;
  sellerName: string;
  saleDate: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  surchargeAmount: number;
  freightAmount: number;
  totalAmount: number;
  notes: string | null;
  items: Array<{
    id: string;
    productId: string;
    productSku: string;
    productName: string;
    description: string | null;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    lineSubtotal: number;
    lineTotal: number;
  }>;
  canEdit: boolean;
  canConfirm: boolean;
  canCancel: boolean;
  canReceivePayment: boolean;
  createdAt: string;
  updatedAt: string;
};

function syncSaleActionFlags(sale: Sale): Sale {
  const draft = sale.status === 'DRAFT';
  const cancelled = sale.status === 'CANCELLED';
  sale.canEdit = draft;
  sale.canConfirm = draft;
  sale.canCancel = !cancelled;
  sale.canReceivePayment = !draft && !cancelled;
  return sale;
}

function ok<T>(data: T) {
  return {
    data,
    timestamp: new Date().toISOString(),
    correlationId: 'e2e',
  };
}

function asPage<T>(rows: T[]) {
  return {
    data: rows,
    page: { number: 0, size: 50, totalElements: rows.length, totalPages: 1 },
    timestamp: new Date().toISOString(),
    correlationId: 'e2e',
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

export type MockStore = {
  customers: Customer[];
  products: Product[];
  categories: Array<{
    id: string;
    name: string;
    description: string | null;
    parentId: string | null;
    parentName: string | null;
    status: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
  sales: Sale[];
  saleSeq: number;
  inventoryQty: Record<string, number>;
  payments: Array<{
    id: string;
    saleId: string;
    saleNumber: string;
    method: string;
    amount: number;
    status: string;
    paidAt: string | null;
    externalReference: string | null;
    notes: string | null;
    installments: number;
    tenderedAmount: number | null;
    changeAmount: number;
    responsibleUserId: string | null;
    responsibleUserName: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
};

export function createMockStore(): MockStore {
  const now = new Date().toISOString();
  return {
    customers: [],
    products: [],
    categories: [
      {
        id: 'cat-1',
        name: 'Geral',
        description: null,
        parentId: null,
        parentName: null,
        status: 'ACTIVE',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    sales: [],
    saleSeq: 1,
    inventoryQty: {},
    payments: [],
  };
}

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

export async function installApiMocks(page: Page, store: MockStore) {
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const path = url.pathname.replace(/\/$/, '');
    const body = request.postDataJSON?.() as Record<string, unknown> | null;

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

      if (path.endsWith('/api/v1/customers') && method === 'GET') {
        return json(route, asPage(store.customers));
      }
      if (path.endsWith('/api/v1/customers') && method === 'POST') {
        const now = new Date().toISOString();
        const created: Customer = {
          id: `cust-${store.customers.length + 1}`,
          type: (body?.type as 'PF' | 'PJ') ?? 'PF',
          name: String(body?.name ?? ''),
          tradeName: (body?.tradeName as string) ?? null,
          document: String(body?.document ?? ''),
          status: 'ACTIVE',
          active: true,
          email: (body?.email as string) ?? null,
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
          createdAt: now,
          updatedAt: now,
        };
        store.customers.push(created);
        return json(route, ok(created), 201);
      }
      if (path.match(/\/api\/v1\/customers\/[^/]+$/) && method === 'GET') {
        const id = path.split('/').pop()!;
        const found = store.customers.find((c) => c.id === id);
        if (!found) {
          return json(route, { message: 'Não encontrado', code: 'NOT_FOUND', status: 404 }, 404);
        }
        return json(route, ok(found));
      }

      if (path.endsWith('/api/v1/categories') && method === 'GET') {
        return json(route, asPage(store.categories));
      }

      if (path.endsWith('/api/v1/products') && method === 'GET') {
        return json(route, asPage(store.products));
      }
      if (path.endsWith('/api/v1/products') && method === 'POST') {
        const now = new Date().toISOString();
        const created: Product = {
          id: `prod-${store.products.length + 1}`,
          internalCode: String(body?.internalCode ?? ''),
          sku: String(body?.sku ?? ''),
          barcode: null,
          name: String(body?.name ?? ''),
          description: null,
          categoryId: String(body?.categoryId ?? 'cat-1'),
          categoryName: 'Geral',
          unitOfMeasure: String(body?.unitOfMeasure ?? 'UN'),
          costPrice: Number(body?.costPrice ?? 0),
          salePrice: Number(body?.salePrice ?? 0),
          minStock: Number(body?.minStock ?? 0),
          stockBelowMinimum: false,
          allowNegativeStock: Boolean(body?.allowNegativeStock),
          imageUrl: null,
          status: 'ACTIVE',
          active: true,
          currentStock: 0,
          createdAt: now,
          updatedAt: now,
        };
        store.products.push(created);
        store.inventoryQty[created.id] = 0;
        return json(route, ok(created), 201);
      }
      if (path.match(/\/api\/v1\/products\/[^/]+$/) && method === 'GET') {
        const id = path.split('/').pop()!;
        const found = store.products.find((p) => p.id === id);
        if (!found) {
          return json(route, { message: 'Não encontrado', code: 'NOT_FOUND', status: 404 }, 404);
        }
        return json(route, ok({ ...found, currentStock: store.inventoryQty[id] ?? 0 }));
      }

      if (path.endsWith('/api/v1/inventory') && method === 'GET') {
        const rows = store.products.map((p) => ({
          inventoryId: `inv-${p.id}`,
          productId: p.id,
          productSku: p.sku,
          productName: p.name,
          unitOfMeasure: p.unitOfMeasure,
          quantity: store.inventoryQty[p.id] ?? 0,
          minStock: p.minStock,
          stockBelowMinimum: (store.inventoryQty[p.id] ?? 0) < p.minStock,
          allowNegativeStock: p.allowNegativeStock,
          version: 1,
          updatedAt: new Date().toISOString(),
        }));
        return json(route, asPage(rows));
      }
      if (path.endsWith('/api/v1/inventory/entries') && method === 'POST') {
        const productId = String(body?.productId ?? '');
        const quantity = Number(body?.quantity ?? 0);
        const product = store.products.find((p) => p.id === productId);
        const previous = store.inventoryQty[productId] ?? 0;
        store.inventoryQty[productId] = previous + quantity;
        if (product) {
          product.currentStock = store.inventoryQty[productId];
        }
        return json(
          route,
          ok({
            id: `mov-${Date.now()}`,
            productId,
            productSku: product?.sku ?? '',
            productName: product?.name ?? '',
            type: 'ENTRY',
            quantity,
            previousBalance: previous,
            newBalance: store.inventoryQty[productId],
            origin: 'MANUAL',
            originId: null,
            reason: null,
            adjustmentReasonId: null,
            adjustmentReasonCode: null,
            adjustmentReasonDescription: null,
            observation: body?.observation ?? null,
            userId: 'u-admin',
            userName: 'Admin E2E',
            createdAt: new Date().toISOString(),
          }),
          201,
        );
      }
      if (path.match(/\/api\/v1\/inventory\/products\/[^/]+$/) && method === 'GET') {
        const productId = path.split('/').pop()!;
        const product = store.products.find((p) => p.id === productId);
        return json(
          route,
          ok({
            inventoryId: `inv-${productId}`,
            productId,
            productSku: product?.sku ?? '',
            productName: product?.name ?? '',
            unitOfMeasure: product?.unitOfMeasure ?? 'UN',
            quantity: store.inventoryQty[productId] ?? 0,
            minStock: product?.minStock ?? 0,
            stockBelowMinimum: false,
            allowNegativeStock: false,
            version: 1,
            updatedAt: new Date().toISOString(),
          }),
        );
      }

      if (path.endsWith('/api/v1/sales') && method === 'GET') {
        return json(route, asPage(store.sales));
      }
      if (path.endsWith('/api/v1/sales') && method === 'POST') {
        const now = new Date().toISOString();
        const sale: Sale = syncSaleActionFlags({
          id: `sale-${store.saleSeq}`,
          saleNumber: `V${String(store.saleSeq).padStart(8, '0')}`,
          customerId: (body?.customerId as string) ?? null,
          customerName: null,
          sellerId: 'u-admin',
          sellerName: 'Admin E2E',
          saleDate: now,
          status: 'DRAFT',
          subtotal: 0,
          discountAmount: 0,
          surchargeAmount: 0,
          freightAmount: 0,
          totalAmount: 0,
          notes: (body?.notes as string) ?? null,
          items: [],
          canEdit: true,
          canConfirm: true,
          canCancel: true,
          canReceivePayment: false,
          createdAt: now,
          updatedAt: now,
        });
        store.saleSeq += 1;
        store.sales.push(sale);
        return json(route, ok(sale), 201);
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+$/) && method === 'GET') {
        const id = path.split('/').pop()!;
        const sale = store.sales.find((s) => s.id === id);
        if (!sale) {
          return json(route, { message: 'Não encontrado', code: 'NOT_FOUND', status: 404 }, 404);
        }
        return json(route, ok(sale));
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+\/status-history$/) && method === 'GET') {
        return json(route, ok([]));
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+\/customer$/) && method === 'PATCH') {
        const id = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === id)!;
        const customer = store.customers.find((c) => c.id === body?.customerId);
        sale.customerId = String(body?.customerId ?? '');
        sale.customerName = customer?.name ?? null;
        sale.updatedAt = new Date().toISOString();
        return json(route, ok(sale));
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+\/items$/) && method === 'POST') {
        const id = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === id)!;
        const product = store.products.find((p) => p.id === body?.productId)!;
        const quantity = Number(body?.quantity ?? 1);
        const unitPrice = Number(body?.unitPrice ?? product.salePrice);
        const lineTotal = quantity * unitPrice;
        const item = {
          id: `item-${sale.items.length + 1}`,
          productId: product.id,
          productSku: product.sku,
          productName: product.name,
          description: product.name,
          quantity,
          unitPrice,
          discountAmount: 0,
          lineSubtotal: lineTotal,
          lineTotal,
        };
        sale.items.push(item);
        sale.subtotal = sale.items.reduce((acc, i) => acc + i.lineTotal, 0);
        sale.totalAmount = sale.subtotal;
        sale.updatedAt = new Date().toISOString();
        return json(route, ok(sale));
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+\/confirm$/) && method === 'POST') {
        const id = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === id)!;
        sale.status = 'CONFIRMED';
        sale.updatedAt = new Date().toISOString();
        syncSaleActionFlags(sale);
        for (const item of sale.items) {
          store.inventoryQty[item.productId] =
            (store.inventoryQty[item.productId] ?? 0) - item.quantity;
        }
        return json(route, ok(sale));
      }
      if (path.match(/\/api\/v1\/sales\/[^/]+\/cancel$/) && method === 'POST') {
        const id = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === id)!;
        if (sale.status === 'CONFIRMED' || sale.status === 'PAID' || sale.status === 'PARTIALLY_PAID') {
          for (const item of sale.items) {
            store.inventoryQty[item.productId] =
              (store.inventoryQty[item.productId] ?? 0) + item.quantity;
          }
        }
        sale.status = 'CANCELLED';
        sale.updatedAt = new Date().toISOString();
        syncSaleActionFlags(sale);
        return json(route, ok(sale));
      }

      if (path.match(/\/api\/v1\/payments\/by-sale\/[^/]+\/balance$/) && method === 'GET') {
        const saleId = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === saleId)!;
        const confirmedPaid = store.payments
          .filter((p) => p.saleId === saleId && p.status === 'CONFIRMED')
          .reduce((acc, p) => acc + p.amount, 0);
        return json(
          route,
          ok({
            saleId,
            saleNumber: sale.saleNumber,
            saleStatus: sale.status,
            saleTotal: sale.totalAmount,
            confirmedPaid,
            balanceDue: Math.max(0, sale.totalAmount - confirmedPaid),
          }),
        );
      }
      if (path.match(/\/api\/v1\/payments\/by-sale\/[^/]+\/summary$/) && method === 'GET') {
        const saleId = path.split('/')[path.split('/').length - 2];
        const sale = store.sales.find((s) => s.id === saleId)!;
        const payments = store.payments.filter((p) => p.saleId === saleId);
        const confirmedPaid = payments
          .filter((p) => p.status === 'CONFIRMED')
          .reduce((acc, p) => acc + p.amount, 0);
        return json(
          route,
          ok({
            saleId,
            saleNumber: sale.saleNumber,
            saleStatus: sale.status,
            saleTotal: sale.totalAmount,
            confirmedPaid,
            pendingAmount: 0,
            cancelledAmount: 0,
            refundedAmount: 0,
            balanceDue: Math.max(0, sale.totalAmount - confirmedPaid),
            fullyPaid: confirmedPaid >= sale.totalAmount,
            payments,
          }),
        );
      }
      if (path.endsWith('/api/v1/payments') && method === 'POST') {
        const saleId = String(body?.saleId ?? '');
        const sale = store.sales.find((s) => s.id === saleId)!;
        const now = new Date().toISOString();
        const payment = {
          id: `pay-${store.payments.length + 1}`,
          saleId,
          saleNumber: sale.saleNumber,
          method: String(body?.method ?? 'PIX'),
          amount: Number(body?.amount ?? 0),
          status: body?.confirmImmediately ? 'CONFIRMED' : 'PENDING',
          paidAt: now,
          externalReference: null,
          notes: null,
          installments: Number(body?.installments ?? 1),
          tenderedAmount: null,
          changeAmount: 0,
          responsibleUserId: 'u-admin',
          responsibleUserName: 'Admin E2E',
          createdAt: now,
          updatedAt: now,
        };
        store.payments.push(payment);
        const confirmedPaid = store.payments
          .filter((p) => p.saleId === saleId && p.status === 'CONFIRMED')
          .reduce((acc, p) => acc + p.amount, 0);
        sale.status = confirmedPaid >= sale.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
        syncSaleActionFlags(sale);
        return json(route, ok(payment), 201);
      }

      if (path.endsWith('/api/v1/dashboard') && method === 'GET') {
        const confirmed = store.sales.filter((s) => s.status !== 'DRAFT' && s.status !== 'CANCELLED');
        const total = confirmed.reduce((acc, s) => acc + s.totalAmount, 0);
        return json(
          route,
          ok({
            generatedAt: new Date().toISOString(),
            dayFrom: new Date().toISOString(),
            dayToExclusive: new Date().toISOString(),
            monthFrom: new Date().toISOString(),
            monthToExclusive: new Date().toISOString(),
            salesToday: { totalAmount: total, count: confirmed.length },
            salesMonth: { totalAmount: total, count: confirmed.length },
            averageTicketMonth: confirmed.length ? total / confirmed.length : 0,
            topProducts: store.products.slice(0, 3).map((p) => ({
              id: p.id,
              code: p.sku,
              name: p.name,
              quantityOrCount: 1,
              amount: p.salePrice,
            })),
            topCustomers: store.customers.slice(0, 3).map((c) => ({
              id: c.id,
              code: c.document,
              name: c.name,
              quantityOrCount: 1,
              amount: total,
            })),
            stockBelowMinimumCount: 0,
            salesByStatus: confirmed.map((s) => ({
              status: s.status,
              count: 1,
              totalAmount: s.totalAmount,
            })),
            salesByPeriod: [{ day: '2026-07-18', totalAmount: total, count: confirmed.length }],
            receiptsByPaymentMethod: store.payments.map((p) => ({
              method: p.method,
              totalAmount: p.amount,
              count: 1,
            })),
          }),
        );
      }

      // Fallback: empty success for unhandled GETs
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
          message: `E2E mock sem rota: ${method} ${path}`,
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
