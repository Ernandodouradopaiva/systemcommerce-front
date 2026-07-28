/**
 * Itens de menu. As permissões listadas devem existir na API;
 * o front apenas compara com as permissões retornadas no login/refresh.
 */
export type NavItemConfig = {
  to: string;
  label: string;
  /** Se omitido, visível para qualquer usuário autenticado. */
  anyOf?: string[];
  /** Agrupamento visual do menu lateral (ex.: Catálogo, Logística). Itens sem grupo caem em "Geral". */
  group?: string;
};

export const NAV_ITEMS: NavItemConfig[] = [
  {
    to: '/dashboard',
    label: 'Início',
    anyOf: ['DASHBOARD_READ', 'DASHBOARD_STORE_READ', 'DASHBOARD_GLOBAL_READ'],
    group: 'Geral',
  },
  { to: '/administracao/usuarios', label: 'Usuários', anyOf: ['USER_READ'], group: 'Cadastros' },
  {
    to: '/administracao/grupos',
    label: 'Grupos de usuários',
    anyOf: ['ACCESS_GROUP_READ', 'ROLE_READ'],
    group: 'Cadastros',
  },
  {
    to: '/administracao/usuarios',
    label: 'Admin. usuários',
    anyOf: ['USER_READ'],
    group: 'Administração',
  },
  {
    to: '/administracao/grupos',
    label: 'Admin. grupos',
    anyOf: ['ACCESS_GROUP_READ', 'ROLE_READ'],
    group: 'Administração',
  },
  {
    to: '/administracao/auditoria-acesso',
    label: 'Auditoria de acesso',
    anyOf: ['ACCESS_AUDIT_READ', 'AUDIT_READ'],
    group: 'Administração',
  },
  {
    to: '/administracao/catalogo-permissoes',
    label: 'Catálogo de permissões',
    anyOf: ['ACCESS_CATALOG_READ'],
    group: 'Administração',
  },
  { to: '/employees', label: 'Profissionais', anyOf: ['EMPLOYEE_READ'], group: 'Cadastros' },
  {
    to: '/sellers',
    label: 'Vendedores',
    anyOf: ['SELLER_READ', 'SALESPERSON_READ'],
    group: 'Cadastros',
  },
  { to: '/customers', label: 'Clientes', anyOf: ['CUSTOMER_READ'], group: 'Cadastros' },
  { to: '/suppliers', label: 'Fornecedores', anyOf: ['SUPPLIER_READ'], group: 'Cadastros' },
  { to: '/carriers', label: 'Transportadoras', anyOf: ['CARRIER_READ'], group: 'Cadastros' },
  {
    to: '/purchase-orders',
    label: 'Compras',
    anyOf: ['PURCHASE_ORDER_READ', 'PURCHASE_RECEIPT_READ'],
    group: 'Compras',
  },
  {
    to: '/purchase-requests',
    label: 'Solicitações de compra',
    anyOf: ['PURCHASE_REQUEST_READ'],
    group: 'Compras',
  },
  {
    to: '/purchase-suggestions',
    label: 'Sugestão de compras',
    anyOf: ['PURCHASE_SUGGESTION_READ', 'PURCHASE_SUGGESTION_MANAGE'],
    group: 'Compras',
  },
  {
    to: '/purchase-quotations',
    label: 'Cotações de compra',
    anyOf: ['PURCHASE_QUOTATION_READ'],
    group: 'Compras',
  },
  {
    to: '/purchase-receipts',
    label: 'Recebimentos de compra',
    anyOf: ['PURCHASE_RECEIPT_READ'],
    group: 'Compras',
  },
  {
    to: '/supplier-returns',
    label: 'Devoluções a fornecedor',
    anyOf: ['SUPPLIER_RETURN_READ'],
    group: 'Compras',
  },
  { to: '/quotes', label: 'Orçamentos', anyOf: ['QUOTE_READ'], group: 'Vendas' },
  {
    to: '/quotes/conversion-dashboard',
    label: 'Dashboard de conversão',
    anyOf: ['QUOTE_READ'],
    group: 'Vendas',
  },
  { to: '/sales-orders', label: 'Pedidos de venda', anyOf: ['SALES_ORDER_READ'], group: 'Vendas' },
  { to: '/sales', label: 'Vendas', anyOf: ['SALE_READ', 'SALE_CREATE'], group: 'Vendas' },
  {
    to: '/financial-accounts',
    label: 'Plano de contas',
    anyOf: ['FINANCIAL_ACCOUNT_READ'],
    group: 'Financeiro',
  },
  {
    to: '/cost-centers',
    label: 'Centros de custo',
    anyOf: ['COST_CENTER_READ'],
    group: 'Financeiro',
  },
  {
    to: '/bank-accounts',
    label: 'Contas bancárias',
    anyOf: ['BANK_ACCOUNT_READ', 'BANK_READ'],
    group: 'Financeiro',
  },
  {
    to: '/payment-methods',
    label: 'Formas de pagamento',
    anyOf: ['PAYMENT_METHOD_READ'],
    group: 'Financeiro',
  },
  {
    to: '/payment-conditions',
    label: 'Condições de pagamento',
    anyOf: ['PAYMENT_CONDITION_READ'],
    group: 'Financeiro',
  },
  {
    to: '/payables',
    label: 'Contas a pagar',
    anyOf: ['PAYABLE_READ'],
    group: 'Financeiro',
  },
  {
    to: '/payables/agenda',
    label: 'Agenda a pagar',
    anyOf: ['PAYABLE_READ'],
    group: 'Financeiro',
  },
  {
    to: '/receivables',
    label: 'Contas a receber',
    anyOf: ['RECEIVABLE_READ'],
    group: 'Financeiro',
  },
  {
    to: '/receivables/agenda',
    label: 'Agenda a receber',
    anyOf: ['RECEIVABLE_READ'],
    group: 'Financeiro',
  },
  {
    to: '/fiscal/establishments',
    label: 'Estabelecimentos fiscais',
    anyOf: ['FISCAL_ESTABLISHMENT_READ'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/certificates',
    label: 'Certificados digitais',
    anyOf: ['FISCAL_CERTIFICATE_READ'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/tax-catalogs',
    label: 'Catálogos tributários',
    anyOf: ['FISCAL_TAX_CATALOG_READ'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/operations',
    label: 'Operações fiscais',
    anyOf: ['FISCAL_OPERATION_READ'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/tax-simulator',
    label: 'Simulador tributário',
    anyOf: ['FISCAL_TAX_ENGINE_READ', 'FISCAL_TAX_ENGINE_CALCULATE'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/documents',
    label: 'Documentos fiscais',
    anyOf: ['FISCAL_DOCUMENT_READ'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/emission',
    label: 'Emissão / cancelamento',
    anyOf: ['FISCAL_NFE_EMIT', 'FISCAL_NFCE_EMIT', 'FISCAL_CANCEL_REQUEST'],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/advanced',
    label: 'Fiscal avançado',
    anyOf: [
      'FISCAL_CCE_READ',
      'FISCAL_CONTINGENCY_READ',
      'FISCAL_INCOMING_READ',
      'FISCAL_SPECIAL_EMIT',
    ],
    group: 'Fiscal',
  },
  {
    to: '/fiscal/ops',
    label: 'Operações fiscais',
    anyOf: [
      'FISCAL_MONITOR_READ',
      'FISCAL_DFE_DISTRIBUTION_READ',
      'FISCAL_REPORT_READ',
      'FISCAL_MANIFESTATION_READ',
    ],
    group: 'Fiscal',
  },
  {
    to: '/categories',
    label: 'Categorias',
    anyOf: ['CATEGORY_READ', 'CATEGORY_MANAGE'],
    group: 'Catálogo',
  },
  { to: '/products', label: 'Produtos', anyOf: ['PRODUCT_READ'], group: 'Catálogo' },
  {
    to: '/brands',
    label: 'Marcas',
    anyOf: ['BRAND_READ', 'BRAND_MANAGE'],
    group: 'Catálogo',
  },
  {
    to: '/manufacturers',
    label: 'Fabricantes',
    anyOf: ['MANUFACTURER_READ', 'MANUFACTURER_MANAGE'],
    group: 'Catálogo',
  },
  {
    to: '/product-lines',
    label: 'Linhas de produto',
    anyOf: ['PRODUCT_LINE_READ', 'PRODUCT_LINE_MANAGE'],
    group: 'Catálogo',
  },
  {
    to: '/units-of-measure',
    label: 'Unidades de medida',
    anyOf: ['UOM_READ', 'UOM_MANAGE'],
    group: 'Catálogo',
  },
  {
    to: '/product-bundles',
    label: 'Kits e combos',
    anyOf: ['BUNDLE_READ', 'BUNDLE_MANAGE'],
    group: 'Catálogo',
  },
  {
    to: '/bills-of-materials',
    label: 'Fichas técnicas',
    anyOf: ['BOM_READ', 'BOM_MANAGE'],
    group: 'Produção',
  },
  {
    to: '/production-orders',
    label: 'Ordens de produção',
    anyOf: ['PRODUCTION_READ', 'PRODUCTION_MANAGE'],
    group: 'Produção',
  },
  {
    to: '/price-tables',
    label: 'Tabelas de preço',
    anyOf: ['PRICE_TABLE_READ', 'PRICE_TABLE_MANAGE'],
    group: 'Precificação',
  },
  {
    to: '/price-tables/simulator',
    label: 'Simulador de preço',
    anyOf: ['PRICE_TABLE_READ', 'PRICE_TABLE_MANAGE'],
    group: 'Precificação',
  },
  {
    to: '/coupons',
    label: 'Cupons',
    anyOf: ['COUPON_READ', 'COUPON_MANAGE'],
    group: 'Precificação',
  },
  { to: '/inventory', label: 'Estoque', anyOf: ['INVENTORY_READ'], group: 'Estoque e logística' },
  {
    to: '/warehouses',
    label: 'Depósitos',
    anyOf: ['WAREHOUSE_READ', 'WAREHOUSE_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/stock-reservations',
    label: 'Reservas de estoque',
    anyOf: ['STOCK_RESERVATION_READ', 'STOCK_RESERVATION_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/inventory-counts',
    label: 'Inventário físico',
    anyOf: ['INVENTORY_COUNT_READ', 'INVENTORY_COUNT_CREATE', 'INVENTORY_COUNT_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/product-batches',
    label: 'Lotes',
    anyOf: ['BATCH_READ', 'BATCH_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/serial-numbers',
    label: 'Números de série',
    anyOf: ['SERIAL_READ', 'SERIAL_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/stock-transfers',
    label: 'Transferências',
    anyOf: ['INVENTORY_MOVE'],
    group: 'Estoque e logística',
  },
  {
    to: '/sales-channels',
    label: 'Canais de venda',
    anyOf: ['INTEGRATION_READ', 'INTEGRATION_MANAGE'],
    group: 'Integrações',
  },
  {
    to: '/marketplace-accounts',
    label: 'Contas marketplace',
    anyOf: ['INTEGRATION_READ', 'INTEGRATION_MANAGE'],
    group: 'Integrações',
  },
  {
    to: '/integration-jobs',
    label: 'Jobs de integração',
    anyOf: ['INTEGRATION_READ', 'INTEGRATION_MANAGE'],
    group: 'Integrações',
  },
  {
    to: '/public-api-credentials',
    label: 'API pública',
    anyOf: ['PUBLIC_API_READ', 'PUBLIC_API_MANAGE'],
    group: 'Integrações',
  },
  {
    to: '/webhooks',
    label: 'Webhooks',
    anyOf: ['WEBHOOK_READ', 'WEBHOOK_MANAGE'],
    group: 'Integrações',
  },
  {
    to: '/picking-orders',
    label: 'Separação (picking)',
    anyOf: ['PICKING_READ', 'PICKING_MANAGE'],
    group: 'Estoque e logística',
  },
  {
    to: '/shipments',
    label: 'Expedição',
    anyOf: ['SHIPMENT_READ', 'SHIPMENT_MANAGE'],
    group: 'Estoque e logística',
  },
  { to: '/pdv', label: 'PDV', anyOf: ['POS_SALE_CREATE', 'POS_OPEN_CASH'], group: 'PDV' },
  { to: '/pdv/caixa/abertura', label: 'Abrir caixa', anyOf: ['POS_OPEN_CASH'], group: 'PDV' },
  {
    to: '/pdv/caixa/fechamento',
    label: 'Fechar caixa',
    anyOf: ['POS_CLOSE_CASH', 'POS_FORCE_CLOSE_CASH'],
    group: 'PDV',
  },
  {
    to: '/pdv/configuracoes',
    label: 'Config. PDV',
    anyOf: ['POS_SETTINGS_READ', 'POS_SETTINGS_MANAGE'],
    group: 'PDV',
  },
  {
    to: '/pdv/dashboard',
    label: 'Dashboard PDV',
    anyOf: ['POS_DASHBOARD_READ', 'POS_REPORT_READ'],
    group: 'PDV',
  },
  { to: '/pdv/relatorios', label: 'Relatórios PDV', anyOf: ['POS_REPORT_READ'], group: 'PDV' },
  {
    to: '/dashboard/executive',
    label: 'Dashboard executivo',
    anyOf: [
      'EXECUTIVE_DASHBOARD_READ',
      'DASHBOARD_READ',
      'DASHBOARD_GLOBAL_READ',
      'DASHBOARD_STORE_READ',
    ],
    group: 'Relatórios e auditoria',
  },
  {
    to: '/analytics',
    label: 'BI gerencial',
    anyOf: ['BI_ANALYTICS_READ', 'BI_ANALYTICS_MANAGE'],
    group: 'Relatórios e auditoria',
  },
  {
    to: '/reports',
    label: 'Relatórios',
    anyOf: ['REPORT_READ', 'REPORT_STORE_READ', 'REPORT_MULTI_STORE_READ', 'REPORT_GLOBAL_READ'],
    group: 'Relatórios e auditoria',
  },
  {
    to: '/pdv/auditoria',
    label: 'Auditoria PDV',
    anyOf: ['POS_AUDIT_READ', 'AUDIT_READ'],
    group: 'Relatórios e auditoria',
  },
  { to: '/audit-logs', label: 'Auditoria', anyOf: ['AUDIT_READ'], group: 'Relatórios e auditoria' },
];

export function filterNavItems(
  items: NavItemConfig[],
  permissions: string[],
): NavItemConfig[] {
  return items.filter((item) => {
    if (!item.anyOf || item.anyOf.length === 0) {
      return true;
    }
    return item.anyOf.some((code) => permissions.includes(code));
  });
}

/** Agrupa itens (já filtrados) preservando a ordem de inserção dos grupos. */
export function groupNavItems(items: NavItemConfig[]): { group: string; items: NavItemConfig[] }[] {
  const order: string[] = [];
  const byGroup = new Map<string, NavItemConfig[]>();
  for (const item of items) {
    const group = item.group ?? 'Geral';
    if (!byGroup.has(group)) {
      byGroup.set(group, []);
      order.push(group);
    }
    byGroup.get(group)!.push(item);
  }
  return order.map((group) => ({ group, items: byGroup.get(group)! }));
}
