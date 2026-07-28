import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ChangePasswordPage } from '@/auth/ChangePasswordPage';
import { ForgotPasswordPage } from '@/auth/ForgotPasswordPage';
import { LoginPage } from '@/auth/LoginPage';
import { PermissionGate } from '@/auth/PermissionGate';
import { ProtectedRoute, PublicOnlyRoute } from '@/auth/RouteGuards';
import { ResetPasswordPage } from '@/auth/ResetPasswordPage';
import { PageLoader } from '@/components/PageLoader';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ForbiddenPage } from '@/routes/ForbiddenPage';
import { NotFoundPage } from '@/routes/NotFoundPage';
import { RootShell } from '@/routes/RootShell';
import { ServerErrorPage } from '@/routes/ServerErrorPage';
import { UnauthorizedPage } from '@/routes/UnauthorizedPage';
import { RequireStoreSelection } from '@/storeContext/RequireStoreSelection';

const DashboardPage = lazy(() =>
  import('@/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const ExecutiveDashboardPage = lazy(() =>
  import('@/dashboard/ExecutiveDashboardPage').then((m) => ({ default: m.ExecutiveDashboardPage })),
);
const AnalyticsPage = lazy(() =>
  import('@/analytics/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
);
const PurchaseSuggestionsPage = lazy(() =>
  import('@/purchaseSuggestions/PurchaseSuggestionsPage').then((m) => ({
    default: m.PurchaseSuggestionsPage,
  })),
);
const AdminGroupsPage = lazy(() =>
  import('@/administration/AdminGroupsPage').then((m) => ({ default: m.AdminGroupsPage })),
);
const AdminGroupDetailPage = lazy(() =>
  import('@/administration/AdminGroupDetailPage').then((m) => ({ default: m.AdminGroupDetailPage })),
);
const AdminUsersPage = lazy(() =>
  import('@/administration/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);
const AccessAuditPage = lazy(() =>
  import('@/administration/AccessAuditPage').then((m) => ({ default: m.AccessAuditPage })),
);
const PermissionCatalogPage = lazy(() =>
  import('@/administration/PermissionCatalogPage').then((m) => ({ default: m.PermissionCatalogPage })),
);
const EmployeesPage = lazy(() =>
  import('@/employees/EmployeesPage').then((m) => ({ default: m.EmployeesPage })),
);
const EmployeeCreatePage = lazy(() =>
  import('@/employees/EmployeeFormPage').then((m) => ({ default: m.EmployeeCreatePage })),
);
const EmployeeEditPage = lazy(() =>
  import('@/employees/EmployeeFormPage').then((m) => ({ default: m.EmployeeEditPage })),
);
const EmployeeDetailPage = lazy(() =>
  import('@/employees/EmployeeDetailPage').then((m) => ({ default: m.EmployeeDetailPage })),
);
const SellersPage = lazy(() =>
  import('@/sellers/SellersPage').then((m) => ({ default: m.SellersPage })),
);
const SellerDetailPage = lazy(() =>
  import('@/sellers/SellerDetailPage').then((m) => ({ default: m.SellerDetailPage })),
);
const CustomersPage = lazy(() =>
  import('@/customers/CustomersPage').then((m) => ({ default: m.CustomersPage })),
);
const CustomerCreatePage = lazy(() =>
  import('@/customers/CustomerFormPage').then((m) => ({ default: m.CustomerCreatePage })),
);
const CustomerEditPage = lazy(() =>
  import('@/customers/CustomerFormPage').then((m) => ({ default: m.CustomerEditPage })),
);
const CustomerDetailPage = lazy(() =>
  import('@/customers/CustomerDetailPage').then((m) => ({ default: m.CustomerDetailPage })),
);
const SuppliersPage = lazy(() =>
  import('@/suppliers/SuppliersPage').then((m) => ({ default: m.SuppliersPage })),
);
const SupplierCreatePage = lazy(() =>
  import('@/suppliers/SupplierFormPage').then((m) => ({ default: m.SupplierCreatePage })),
);
const SupplierEditPage = lazy(() =>
  import('@/suppliers/SupplierFormPage').then((m) => ({ default: m.SupplierEditPage })),
);
const SupplierDetailPage = lazy(() =>
  import('@/suppliers/SupplierDetailPage').then((m) => ({ default: m.SupplierDetailPage })),
);
const QuotesPage = lazy(() =>
  import('@/quotes/QuotesPage').then((m) => ({ default: m.QuotesPage })),
);
const QuoteCreatePage = lazy(() =>
  import('@/quotes/QuoteFormPage').then((m) => ({ default: m.QuoteCreatePage })),
);
const QuoteEditPage = lazy(() =>
  import('@/quotes/QuoteFormPage').then((m) => ({ default: m.QuoteEditPage })),
);
const QuoteDetailPage = lazy(() =>
  import('@/quotes/QuoteDetailPage').then((m) => ({ default: m.QuoteDetailPage })),
);
const SalesOrdersPage = lazy(() =>
  import('@/salesOrders/SalesOrdersPage').then((m) => ({ default: m.SalesOrdersPage })),
);
const SalesOrderCreatePage = lazy(() =>
  import('@/salesOrders/SalesOrderFormPage').then((m) => ({ default: m.SalesOrderCreatePage })),
);
const SalesOrderEditPage = lazy(() =>
  import('@/salesOrders/SalesOrderFormPage').then((m) => ({ default: m.SalesOrderEditPage })),
);
const SalesOrderDetailPage = lazy(() =>
  import('@/salesOrders/SalesOrderDetailPage').then((m) => ({ default: m.SalesOrderDetailPage })),
);
const PurchaseOrdersPage = lazy(() =>
  import('@/purchaseOrders/PurchaseOrdersPage').then((m) => ({ default: m.PurchaseOrdersPage })),
);
const PurchaseOrderCreatePage = lazy(() =>
  import('@/purchaseOrders/PurchaseOrderFormPage').then((m) => ({
    default: m.PurchaseOrderCreatePage,
  })),
);
const PurchaseOrderEditPage = lazy(() =>
  import('@/purchaseOrders/PurchaseOrderFormPage').then((m) => ({
    default: m.PurchaseOrderEditPage,
  })),
);
const PurchaseOrderDetailPage = lazy(() =>
  import('@/purchaseOrders/PurchaseOrderDetailPage').then((m) => ({
    default: m.PurchaseOrderDetailPage,
  })),
);
const PurchaseReceiptsPage = lazy(() =>
  import('@/purchaseReceipts/PurchaseReceiptsPage').then((m) => ({
    default: m.PurchaseReceiptsPage,
  })),
);
const PurchaseReceiptFormPage = lazy(() =>
  import('@/purchaseReceipts/PurchaseReceiptFormPage').then((m) => ({
    default: m.PurchaseReceiptFormPage,
  })),
);
const PurchaseReceiptDraftFormPage = lazy(() =>
  import('@/purchaseReceipts/PurchaseReceiptDraftFormPage').then((m) => ({
    default: m.PurchaseReceiptDraftFormPage,
  })),
);
const PurchaseReceiptDetailPage = lazy(() =>
  import('@/purchaseReceipts/PurchaseReceiptDetailPage').then((m) => ({
    default: m.PurchaseReceiptDetailPage,
  })),
);
const PurchaseRequestsPage = lazy(() =>
  import('@/purchaseRequests/PurchaseRequestsPage').then((m) => ({
    default: m.PurchaseRequestsPage,
  })),
);
const PurchaseRequestCreatePage = lazy(() =>
  import('@/purchaseRequests/PurchaseRequestFormPage').then((m) => ({
    default: m.PurchaseRequestCreatePage,
  })),
);
const PurchaseRequestEditPage = lazy(() =>
  import('@/purchaseRequests/PurchaseRequestFormPage').then((m) => ({
    default: m.PurchaseRequestEditPage,
  })),
);
const PurchaseRequestDetailPage = lazy(() =>
  import('@/purchaseRequests/PurchaseRequestDetailPage').then((m) => ({
    default: m.PurchaseRequestDetailPage,
  })),
);
const PurchaseQuotationsPage = lazy(() =>
  import('@/purchaseQuotations/PurchaseQuotationsPage').then((m) => ({
    default: m.PurchaseQuotationsPage,
  })),
);
const PurchaseQuotationCreatePage = lazy(() =>
  import('@/purchaseQuotations/PurchaseQuotationFormPage').then((m) => ({
    default: m.PurchaseQuotationCreatePage,
  })),
);
const PurchaseQuotationDetailPage = lazy(() =>
  import('@/purchaseQuotations/PurchaseQuotationDetailPage').then((m) => ({
    default: m.PurchaseQuotationDetailPage,
  })),
);
const SupplierReturnsPage = lazy(() =>
  import('@/supplierReturns/SupplierReturnsPage').then((m) => ({
    default: m.SupplierReturnsPage,
  })),
);
const SupplierReturnCreatePage = lazy(() =>
  import('@/supplierReturns/SupplierReturnFormPage').then((m) => ({
    default: m.SupplierReturnCreatePage,
  })),
);
const SupplierReturnEditPage = lazy(() =>
  import('@/supplierReturns/SupplierReturnFormPage').then((m) => ({
    default: m.SupplierReturnEditPage,
  })),
);
const SupplierReturnDetailPage = lazy(() =>
  import('@/supplierReturns/SupplierReturnDetailPage').then((m) => ({
    default: m.SupplierReturnDetailPage,
  })),
);
const CategoriesPage = lazy(() =>
  import('@/categories/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const CategoryCreatePage = lazy(() =>
  import('@/categories/CategoryFormPage').then((m) => ({ default: m.CategoryCreatePage })),
);
const CategoryEditPage = lazy(() =>
  import('@/categories/CategoryFormPage').then((m) => ({ default: m.CategoryEditPage })),
);
const CategoryDetailPage = lazy(() =>
  import('@/categories/CategoryDetailPage').then((m) => ({ default: m.CategoryDetailPage })),
);
const ProductsPage = lazy(() =>
  import('@/products/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const ProductCreatePage = lazy(() =>
  import('@/products/ProductFormPage').then((m) => ({ default: m.ProductCreatePage })),
);
const ProductEditPage = lazy(() =>
  import('@/products/ProductFormPage').then((m) => ({ default: m.ProductEditPage })),
);
const ProductDetailPage = lazy(() =>
  import('@/products/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const BrandsPage = lazy(() =>
  import('@/brands/BrandsPage').then((m) => ({ default: m.BrandsPage })),
);
const ManufacturersPage = lazy(() =>
  import('@/manufacturers/ManufacturersPage').then((m) => ({ default: m.ManufacturersPage })),
);
const ProductLinesPage = lazy(() =>
  import('@/productLines/ProductLinesPage').then((m) => ({ default: m.ProductLinesPage })),
);
const UnitsOfMeasurePage = lazy(() =>
  import('@/unitsOfMeasure/UnitsOfMeasurePage').then((m) => ({ default: m.UnitsOfMeasurePage })),
);
const CarriersPage = lazy(() =>
  import('@/carriers/CarriersPage').then((m) => ({ default: m.CarriersPage })),
);
const FinancialAccountsPage = lazy(() =>
  import('@/finance/FinancialAccountsPage').then((m) => ({ default: m.FinancialAccountsPage })),
);
const CostCentersPage = lazy(() =>
  import('@/finance/CostCentersPage').then((m) => ({ default: m.CostCentersPage })),
);
const FiscalEstablishmentsPage = lazy(() =>
  import('@/fiscal/FiscalEstablishmentsPage').then((m) => ({ default: m.FiscalEstablishmentsPage })),
);
const FiscalCertificatesPage = lazy(() =>
  import('@/fiscal/FiscalCertificatesPage').then((m) => ({ default: m.FiscalCertificatesPage })),
);
const FiscalTaxCatalogsPage = lazy(() =>
  import('@/fiscal/FiscalTaxCatalogsPage').then((m) => ({ default: m.FiscalTaxCatalogsPage })),
);
const FiscalOperationsPage = lazy(() =>
  import('@/fiscal/FiscalOperationsPage').then((m) => ({ default: m.FiscalOperationsPage })),
);
const FiscalTaxSimulatorPage = lazy(() =>
  import('@/fiscal/FiscalTaxSimulatorPage').then((m) => ({ default: m.FiscalTaxSimulatorPage })),
);
const FiscalDocumentsPage = lazy(() =>
  import('@/fiscal/FiscalDocumentsPage').then((m) => ({ default: m.FiscalDocumentsPage })),
);
const FiscalEmissionPage = lazy(() =>
  import('@/fiscal/FiscalEmissionPage').then((m) => ({ default: m.FiscalEmissionPage })),
);
const FiscalAdvancedPage = lazy(() =>
  import('@/fiscal/FiscalAdvancedPage').then((m) => ({ default: m.FiscalAdvancedPage })),
);
const FiscalOpsPage = lazy(() =>
  import('@/fiscal/FiscalOpsPage').then((m) => ({ default: m.FiscalOpsPage })),
);
const BankAccountsPage = lazy(() =>
  import('@/finance/BankAccountsPage').then((m) => ({ default: m.BankAccountsPage })),
);
const PaymentMethodsPage = lazy(() =>
  import('@/finance/PaymentMethodsPage').then((m) => ({ default: m.PaymentMethodsPage })),
);
const PaymentConditionsPage = lazy(() =>
  import('@/finance/PaymentConditionsPage').then((m) => ({ default: m.PaymentConditionsPage })),
);
const PayablesPage = lazy(() =>
  import('@/finance/PayablesPage').then((m) => ({ default: m.PayablesPage })),
);
const PayableAgendaPage = lazy(() =>
  import('@/finance/PayableAgendaPage').then((m) => ({ default: m.PayableAgendaPage })),
);
const ReceivablesPage = lazy(() =>
  import('@/finance/ReceivablesPage').then((m) => ({ default: m.ReceivablesPage })),
);
const ReceivableAgendaPage = lazy(() =>
  import('@/finance/ReceivableAgendaPage').then((m) => ({ default: m.ReceivableAgendaPage })),
);
const StockReservationsPage = lazy(() =>
  import('@/stockReservations/StockReservationsPage').then((m) => ({
    default: m.StockReservationsPage,
  })),
);
const InventoryCountsPage = lazy(() =>
  import('@/inventoryCounts/InventoryCountsPage').then((m) => ({ default: m.InventoryCountsPage })),
);
const InventoryCountDetailPage = lazy(() =>
  import('@/inventoryCounts/InventoryCountDetailPage').then((m) => ({
    default: m.InventoryCountDetailPage,
  })),
);
const ProductBatchesPage = lazy(() =>
  import('@/productBatches/ProductBatchesPage').then((m) => ({ default: m.ProductBatchesPage })),
);
const ProductBatchDetailPage = lazy(() =>
  import('@/productBatches/ProductBatchDetailPage').then((m) => ({ default: m.ProductBatchDetailPage })),
);
const SerialNumbersPage = lazy(() =>
  import('@/serialNumbers/SerialNumbersPage').then((m) => ({ default: m.SerialNumbersPage })),
);
const SerialNumberDetailPage = lazy(() =>
  import('@/serialNumbers/SerialNumberDetailPage').then((m) => ({ default: m.SerialNumberDetailPage })),
);
const ProductBundlesPage = lazy(() =>
  import('@/productBundles/ProductBundlesPage').then((m) => ({ default: m.ProductBundlesPage })),
);
const ProductBundleDetailPage = lazy(() =>
  import('@/productBundles/ProductBundleDetailPage').then((m) => ({ default: m.ProductBundleDetailPage })),
);
const BillsOfMaterialsPage = lazy(() =>
  import('@/production/BillsOfMaterialsPage').then((m) => ({ default: m.BillsOfMaterialsPage })),
);
const ProductionOrdersPage = lazy(() =>
  import('@/production/ProductionOrdersPage').then((m) => ({ default: m.ProductionOrdersPage })),
);
const ProductionOrderDetailPage = lazy(() =>
  import('@/production/ProductionOrderDetailPage').then((m) => ({
    default: m.ProductionOrderDetailPage,
  })),
);
const StockTransfersPage = lazy(() =>
  import('@/stockTransfers/StockTransfersPage').then((m) => ({ default: m.StockTransfersPage })),
);
const SalesChannelsPage = lazy(() =>
  import('@/integration/SalesChannelsPage').then((m) => ({ default: m.SalesChannelsPage })),
);
const MarketplaceAccountsPage = lazy(() =>
  import('@/integration/MarketplaceAccountsPage').then((m) => ({ default: m.MarketplaceAccountsPage })),
);
const IntegrationJobsPage = lazy(() =>
  import('@/integration/IntegrationJobsPage').then((m) => ({ default: m.IntegrationJobsPage })),
);
const PublicApiCredentialsPage = lazy(() =>
  import('@/integration/PublicApiCredentialsPage').then((m) => ({ default: m.PublicApiCredentialsPage })),
);
const WebhooksPage = lazy(() =>
  import('@/integration/WebhooksPage').then((m) => ({ default: m.WebhooksPage })),
);
const StockTransferDetailPage = lazy(() =>
  import('@/stockTransfers/StockTransferDetailPage').then((m) => ({
    default: m.StockTransferDetailPage,
  })),
);
const PickingOrdersPage = lazy(() =>
  import('@/pickingOrders/PickingOrdersPage').then((m) => ({ default: m.PickingOrdersPage })),
);
const PickingOrderCollectPage = lazy(() =>
  import('@/pickingOrders/PickingOrdersPage').then((m) => ({ default: m.PickingOrderCollectPage })),
);
const ShipmentsPage = lazy(() =>
  import('@/shipments/ShipmentsPage').then((m) => ({ default: m.ShipmentsPage })),
);
const ShipmentDetailPage = lazy(() =>
  import('@/shipments/ShipmentsPage').then((m) => ({ default: m.ShipmentDetailPage })),
);
const CouponsPage = lazy(() =>
  import('@/coupons/CouponsPage').then((m) => ({ default: m.CouponsPage })),
);
const PriceSimulatorPage = lazy(() =>
  import('@/priceSimulator/PriceSimulatorPage').then((m) => ({ default: m.PriceSimulatorPage })),
);
const QuoteConversionDashboardPage = lazy(() =>
  import('@/quotes/QuoteConversionDashboardPage').then((m) => ({
    default: m.QuoteConversionDashboardPage,
  })),
);
const QuotePdfPage = lazy(() =>
  import('@/quotes/QuotePdfPage').then((m) => ({ default: m.QuotePdfPage })),
);
const InventoryPage = lazy(() =>
  import('@/inventory/InventoryPage').then((m) => ({ default: m.InventoryPage })),
);
const InventoryBelowMinimumPage = lazy(() =>
  import('@/inventory/InventoryBelowMinimumPage').then((m) => ({
    default: m.InventoryBelowMinimumPage,
  })),
);
const InventoryMovementsPage = lazy(() =>
  import('@/inventory/InventoryMovementsPage').then((m) => ({ default: m.InventoryMovementsPage })),
);
const InventoryEntryPage = lazy(() =>
  import('@/inventory/InventoryEntryPage').then((m) => ({ default: m.InventoryEntryPage })),
);
const InventoryAdjustmentPage = lazy(() =>
  import('@/inventory/InventoryAdjustmentPage').then((m) => ({
    default: m.InventoryAdjustmentPage,
  })),
);
const InventoryProductDetailPage = lazy(() =>
  import('@/inventory/InventoryProductDetailPage').then((m) => ({
    default: m.InventoryProductDetailPage,
  })),
);
const SalesPage = lazy(() => import('@/sales/SalesPage').then((m) => ({ default: m.SalesPage })));
const SaleDraftPage = lazy(() =>
  import('@/sales/SaleDraftPage').then((m) => ({ default: m.SaleDraftPage })),
);
const SaleDetailPage = lazy(() =>
  import('@/sales/SaleDetailPage').then((m) => ({ default: m.SaleDetailPage })),
);
const ReportsPage = lazy(() =>
  import('@/reports/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);
const AuditLogsPage = lazy(() =>
  import('@/audit/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })),
);
const PosSettingsAdminPage = lazy(() =>
  import('@/pos/settings/PosSettingsAdminPage').then((m) => ({
    default: m.PosSettingsAdminPage,
  })),
);
const PosReportsPage = lazy(() =>
  import('@/pos/reports/PosReportsPage').then((m) => ({ default: m.PosReportsPage })),
);
const PosDashboardPage = lazy(() =>
  import('@/pos/reports/PosDashboardPage').then((m) => ({ default: m.PosDashboardPage })),
);
const PosAuditPage = lazy(() =>
  import('@/pos/audit/PosAuditPage').then((m) => ({ default: m.PosAuditPage })),
);
const PosPage = lazy(() => import('@/pos/PosPage').then((m) => ({ default: m.PosPage })));
const CashOpenPage = lazy(() =>
  import('@/pos/CashOpenPage').then((m) => ({ default: m.CashOpenPage })),
);
const CashClosePage = lazy(() =>
  import('@/pos/CashClosePage').then((m) => ({ default: m.CashClosePage })),
);
const StoreSelectionPage = lazy(() =>
  import('@/storeContext/StoreSelectionPage').then((m) => ({ default: m.StoreSelectionPage })),
);

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoader label="Carregando módulo..." />}>{children}</Suspense>;
}

function gated(permissions: string[], element: ReactNode) {
  return (
    <Lazy>
      <PermissionGate permissions={permissions}>{element}</PermissionGate>
    </Lazy>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootShell />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/forgot-password', element: <ForgotPasswordPage /> },
              { path: '/reset-password', element: <ResetPasswordPage /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/pdv',
            element: gated(['POS_SALE_CREATE', 'POS_OPEN_CASH', 'POS_VIEW_SESSION'], <PosPage />),
          },
          {
            path: '/pdv/caixa/abertura',
            element: gated(['POS_OPEN_CASH'], <CashOpenPage />),
          },
          {
            path: '/pdv/caixa/fechamento',
            element: gated(
              ['POS_CLOSE_CASH', 'POS_FORCE_CLOSE_CASH', 'POS_VIEW_SESSION'],
              <CashClosePage />,
            ),
          },
          {
            path: '/selecionar-loja',
            element: (
              <Lazy>
                <StoreSelectionPage />
              </Lazy>
            ),
          },
          {
            element: <AppLayout />,
            children: [
              { path: '/account/password', element: <ChangePasswordPage /> },
              {
                path: '/users',
                element: <Navigate to="/administracao/usuarios" replace />,
              },
              {
                path: '/access-groups',
                element: <Navigate to="/administracao/grupos" replace />,
              },
              {
                path: '/administracao/grupos',
                element: gated(['ACCESS_GROUP_READ', 'ROLE_READ'], <AdminGroupsPage />),
              },
              {
                path: '/administracao/grupos/:groupId',
                element: gated(['ACCESS_GROUP_READ', 'ROLE_READ'], <AdminGroupDetailPage />),
              },
              {
                path: '/administracao/grupos/:groupId/permissoes',
                element: gated(['ACCESS_GROUP_READ', 'ROLE_READ'], <AdminGroupDetailPage />),
              },
              {
                path: '/administracao/usuarios',
                element: gated(['USER_READ'], <AdminUsersPage />),
              },
              {
                path: '/administracao/auditoria-acesso',
                element: gated(['ACCESS_AUDIT_READ', 'AUDIT_READ'], <AccessAuditPage />),
              },
              {
                path: '/administracao/catalogo-permissoes',
                element: gated(['ACCESS_CATALOG_READ'], <PermissionCatalogPage />),
              },
              {
                element: <RequireStoreSelection />,
                children: [
                  { index: true, element: <Navigate to="/dashboard" replace /> },
                  {
                    path: '/dashboard',
                    element: gated(
                      ['DASHBOARD_READ', 'DASHBOARD_STORE_READ', 'DASHBOARD_GLOBAL_READ'],
                      <DashboardPage />,
                    ),
                  },
                  {
                    path: '/dashboard/executive',
                    element: gated(
                      [
                        'EXECUTIVE_DASHBOARD_READ',
                        'DASHBOARD_READ',
                        'DASHBOARD_GLOBAL_READ',
                        'DASHBOARD_STORE_READ',
                      ],
                      <ExecutiveDashboardPage />,
                    ),
                  },
                  { path: '/employees', element: gated(['EMPLOYEE_READ'], <EmployeesPage />) },
                  {
                    path: '/employees/new',
                    element: gated(['EMPLOYEE_CREATE'], <EmployeeCreatePage />),
                  },
                  {
                    path: '/employees/:id',
                    element: gated(['EMPLOYEE_READ'], <EmployeeDetailPage />),
                  },
                  {
                    path: '/employees/:id/edit',
                    element: gated(['EMPLOYEE_UPDATE'], <EmployeeEditPage />),
                  },
                  { path: '/sellers', element: gated(['SELLER_READ', 'SALESPERSON_READ'], <SellersPage />) },
                  {
                    path: '/sellers/:id',
                    element: gated(['SELLER_READ', 'SALESPERSON_READ'], <SellerDetailPage />),
                  },
                  { path: '/customers', element: gated(['CUSTOMER_READ'], <CustomersPage />) },
                  {
                    path: '/customers/new',
                    element: gated(['CUSTOMER_CREATE'], <CustomerCreatePage />),
                  },
                  {
                    path: '/customers/:id',
                    element: gated(['CUSTOMER_READ'], <CustomerDetailPage />),
                  },
                  {
                    path: '/customers/:id/edit',
                    element: gated(['CUSTOMER_UPDATE'], <CustomerEditPage />),
                  },
                  { path: '/suppliers', element: gated(['SUPPLIER_READ'], <SuppliersPage />) },
                  {
                    path: '/suppliers/new',
                    element: gated(['SUPPLIER_CREATE'], <SupplierCreatePage />),
                  },
                  {
                    path: '/suppliers/:id',
                    element: gated(['SUPPLIER_READ'], <SupplierDetailPage />),
                  },
                  {
                    path: '/suppliers/:id/edit',
                    element: gated(['SUPPLIER_UPDATE'], <SupplierEditPage />),
                  },
                  { path: '/quotes', element: gated(['QUOTE_READ'], <QuotesPage />) },
                  {
                    path: '/quotes/conversion-dashboard',
                    element: gated(['QUOTE_READ'], <QuoteConversionDashboardPage />),
                  },
                  {
                    path: '/quotes/new',
                    element: gated(['QUOTE_CREATE'], <QuoteCreatePage />),
                  },
                  {
                    path: '/quotes/:id/edit',
                    element: gated(['QUOTE_UPDATE'], <QuoteEditPage />),
                  },
                  {
                    path: '/quotes/:id/pdf',
                    element: gated(['QUOTE_READ'], <QuotePdfPage />),
                  },
                  {
                    path: '/quotes/:id',
                    element: gated(['QUOTE_READ'], <QuoteDetailPage />),
                  },
                  {
                    path: '/brands',
                    element: gated(['BRAND_READ', 'BRAND_MANAGE'], <BrandsPage />),
                  },
                  {
                    path: '/manufacturers',
                    element: gated(['MANUFACTURER_READ', 'MANUFACTURER_MANAGE'], <ManufacturersPage />),
                  },
                  {
                    path: '/product-lines',
                    element: gated(['PRODUCT_LINE_READ', 'PRODUCT_LINE_MANAGE'], <ProductLinesPage />),
                  },
                  {
                    path: '/units-of-measure',
                    element: gated(['UOM_READ', 'UOM_MANAGE'], <UnitsOfMeasurePage />),
                  },
                  {
                    path: '/carriers',
                    element: gated(['CARRIER_READ', 'CARRIER_MANAGE'], <CarriersPage />),
                  },
                  {
                    path: '/financial-accounts',
                    element: gated(['FINANCIAL_ACCOUNT_READ'], <FinancialAccountsPage />),
                  },
                  {
                    path: '/cost-centers',
                    element: gated(['COST_CENTER_READ'], <CostCentersPage />),
                  },
                  {
                    path: '/fiscal/establishments',
                    element: gated(['FISCAL_ESTABLISHMENT_READ'], <FiscalEstablishmentsPage />),
                  },
                  {
                    path: '/fiscal/certificates',
                    element: gated(['FISCAL_CERTIFICATE_READ'], <FiscalCertificatesPage />),
                  },
                  {
                    path: '/fiscal/tax-catalogs',
                    element: gated(['FISCAL_TAX_CATALOG_READ'], <FiscalTaxCatalogsPage />),
                  },
                  {
                    path: '/fiscal/operations',
                    element: gated(['FISCAL_OPERATION_READ'], <FiscalOperationsPage />),
                  },
                  {
                    path: '/fiscal/tax-simulator',
                    element: gated(
                      ['FISCAL_TAX_ENGINE_READ', 'FISCAL_TAX_ENGINE_CALCULATE'],
                      <FiscalTaxSimulatorPage />,
                    ),
                  },
                  {
                    path: '/fiscal/documents',
                    element: gated(['FISCAL_DOCUMENT_READ'], <FiscalDocumentsPage />),
                  },
                  {
                    path: '/fiscal/emission',
                    element: gated(
                      ['FISCAL_NFE_EMIT', 'FISCAL_NFCE_EMIT', 'FISCAL_CANCEL_REQUEST'],
                      <FiscalEmissionPage />,
                    ),
                  },
                  {
                    path: '/fiscal/advanced',
                    element: gated(
                      [
                        'FISCAL_CCE_READ',
                        'FISCAL_CONTINGENCY_READ',
                        'FISCAL_INCOMING_READ',
                        'FISCAL_SPECIAL_EMIT',
                      ],
                      <FiscalAdvancedPage />,
                    ),
                  },
                  {
                    path: '/fiscal/ops',
                    element: gated(
                      [
                        'FISCAL_MONITOR_READ',
                        'FISCAL_DFE_DISTRIBUTION_READ',
                        'FISCAL_REPORT_READ',
                        'FISCAL_MANIFESTATION_READ',
                      ],
                      <FiscalOpsPage />,
                    ),
                  },
                  {
                    path: '/bank-accounts',
                    element: gated(['BANK_ACCOUNT_READ', 'BANK_READ'], <BankAccountsPage />),
                  },
                  {
                    path: '/payment-methods',
                    element: gated(['PAYMENT_METHOD_READ'], <PaymentMethodsPage />),
                  },
                  {
                    path: '/payment-conditions',
                    element: gated(['PAYMENT_CONDITION_READ'], <PaymentConditionsPage />),
                  },
                  {
                    path: '/payables',
                    element: gated(['PAYABLE_READ'], <PayablesPage />),
                  },
                  {
                    path: '/payables/agenda',
                    element: gated(['PAYABLE_READ'], <PayableAgendaPage />),
                  },
                  {
                    path: '/receivables',
                    element: gated(['RECEIVABLE_READ'], <ReceivablesPage />),
                  },
                  {
                    path: '/receivables/agenda',
                    element: gated(['RECEIVABLE_READ'], <ReceivableAgendaPage />),
                  },
                  {
                    path: '/stock-reservations',
                    element: gated(
                      ['STOCK_RESERVATION_READ', 'STOCK_RESERVATION_MANAGE'],
                      <StockReservationsPage />,
                    ),
                  },
                  {
                    path: '/inventory-counts',
                    element: gated(
                      ['INVENTORY_COUNT_READ', 'INVENTORY_COUNT_CREATE', 'INVENTORY_COUNT_MANAGE'],
                      <InventoryCountsPage />,
                    ),
                  },
                  {
                    path: '/inventory-counts/:id',
                    element: gated(
                      ['INVENTORY_COUNT_READ', 'INVENTORY_COUNT_MANAGE'],
                      <InventoryCountDetailPage />,
                    ),
                  },
                  {
                    path: '/product-batches',
                    element: gated(['BATCH_READ', 'BATCH_MANAGE'], <ProductBatchesPage />),
                  },
                  {
                    path: '/product-batches/:id',
                    element: gated(['BATCH_READ', 'BATCH_MANAGE'], <ProductBatchDetailPage />),
                  },
                  {
                    path: '/serial-numbers',
                    element: gated(['SERIAL_READ', 'SERIAL_MANAGE'], <SerialNumbersPage />),
                  },
                  {
                    path: '/serial-numbers/:id',
                    element: gated(['SERIAL_READ', 'SERIAL_MANAGE'], <SerialNumberDetailPage />),
                  },
                  {
                    path: '/stock-transfers',
                    element: gated(['INVENTORY_MOVE'], <StockTransfersPage />),
                  },
                  {
                    path: '/stock-transfers/:id',
                    element: gated(['INVENTORY_MOVE'], <StockTransferDetailPage />),
                  },
                  {
                    path: '/sales-channels',
                    element: gated(['INTEGRATION_READ', 'INTEGRATION_MANAGE'], <SalesChannelsPage />),
                  },
                  {
                    path: '/marketplace-accounts',
                    element: gated(['INTEGRATION_READ', 'INTEGRATION_MANAGE'], <MarketplaceAccountsPage />),
                  },
                  {
                    path: '/integration-jobs',
                    element: gated(['INTEGRATION_READ', 'INTEGRATION_MANAGE'], <IntegrationJobsPage />),
                  },
                  {
                    path: '/public-api-credentials',
                    element: gated(['PUBLIC_API_READ', 'PUBLIC_API_MANAGE'], <PublicApiCredentialsPage />),
                  },
                  {
                    path: '/webhooks',
                    element: gated(['WEBHOOK_READ', 'WEBHOOK_MANAGE'], <WebhooksPage />),
                  },
                  {
                    path: '/picking-orders',
                    element: gated(['PICKING_READ', 'PICKING_MANAGE'], <PickingOrdersPage />),
                  },
                  {
                    path: '/picking-orders/:id',
                    element: gated(['PICKING_READ', 'PICKING_MANAGE'], <PickingOrderCollectPage />),
                  },
                  {
                    path: '/shipments',
                    element: gated(['SHIPMENT_READ', 'SHIPMENT_MANAGE'], <ShipmentsPage />),
                  },
                  {
                    path: '/shipments/:id',
                    element: gated(['SHIPMENT_READ', 'SHIPMENT_MANAGE'], <ShipmentDetailPage />),
                  },
                  {
                    path: '/coupons',
                    element: gated(['COUPON_READ', 'COUPON_MANAGE'], <CouponsPage />),
                  },
                  {
                    path: '/price-tables/simulator',
                    element: gated(['PRICE_TABLE_READ', 'PRICE_TABLE_MANAGE'], <PriceSimulatorPage />),
                  },
                  {
                    path: '/sales-orders',
                    element: gated(['SALES_ORDER_READ'], <SalesOrdersPage />),
                  },
                  {
                    path: '/sales-orders/new',
                    element: gated(['SALES_ORDER_CREATE'], <SalesOrderCreatePage />),
                  },
                  {
                    path: '/sales-orders/:id/edit',
                    element: gated(['SALES_ORDER_UPDATE'], <SalesOrderEditPage />),
                  },
                  {
                    path: '/sales-orders/:id',
                    element: gated(['SALES_ORDER_READ'], <SalesOrderDetailPage />),
                  },
                  {
                    path: '/purchase-orders',
                    element: gated(['PURCHASE_ORDER_READ'], <PurchaseOrdersPage />),
                  },
                  {
                    path: '/purchase-orders/new',
                    element: gated(['PURCHASE_ORDER_CREATE'], <PurchaseOrderCreatePage />),
                  },
                  {
                    path: '/purchase-orders/:id/edit',
                    element: gated(['PURCHASE_ORDER_UPDATE'], <PurchaseOrderEditPage />),
                  },
                  {
                    path: '/purchase-orders/:id/receive',
                    element: gated(['PURCHASE_RECEIPT_CREATE'], <PurchaseReceiptFormPage />),
                  },
                  {
                    path: '/purchase-orders/:id/receive/draft',
                    element: gated(['PURCHASE_RECEIPT_CREATE'], <PurchaseReceiptDraftFormPage />),
                  },
                  {
                    path: '/purchase-orders/:id',
                    element: gated(['PURCHASE_ORDER_READ'], <PurchaseOrderDetailPage />),
                  },
                  {
                    path: '/purchase-receipts',
                    element: gated(['PURCHASE_RECEIPT_READ'], <PurchaseReceiptsPage />),
                  },
                  {
                    path: '/purchase-receipts/:id',
                    element: gated(['PURCHASE_RECEIPT_READ'], <PurchaseReceiptDetailPage />),
                  },
                  {
                    path: '/purchase-requests',
                    element: gated(['PURCHASE_REQUEST_READ'], <PurchaseRequestsPage />),
                  },
                  {
                    path: '/purchase-requests/new',
                    element: gated(['PURCHASE_REQUEST_CREATE'], <PurchaseRequestCreatePage />),
                  },
                  {
                    path: '/purchase-requests/:id/edit',
                    element: gated(['PURCHASE_REQUEST_UPDATE'], <PurchaseRequestEditPage />),
                  },
                  {
                    path: '/purchase-requests/:id',
                    element: gated(['PURCHASE_REQUEST_READ'], <PurchaseRequestDetailPage />),
                  },
                  {
                    path: '/purchase-suggestions',
                    element: gated(
                      ['PURCHASE_SUGGESTION_READ', 'PURCHASE_SUGGESTION_MANAGE'],
                      <PurchaseSuggestionsPage />,
                    ),
                  },
                  {
                    path: '/purchase-quotations',
                    element: gated(['PURCHASE_QUOTATION_READ'], <PurchaseQuotationsPage />),
                  },
                  {
                    path: '/purchase-quotations/new',
                    element: gated(['PURCHASE_QUOTATION_CREATE'], <PurchaseQuotationCreatePage />),
                  },
                  {
                    path: '/purchase-quotations/:id',
                    element: gated(['PURCHASE_QUOTATION_READ'], <PurchaseQuotationDetailPage />),
                  },
                  {
                    path: '/supplier-returns',
                    element: gated(['SUPPLIER_RETURN_READ'], <SupplierReturnsPage />),
                  },
                  {
                    path: '/supplier-returns/new',
                    element: gated(['SUPPLIER_RETURN_CREATE'], <SupplierReturnCreatePage />),
                  },
                  {
                    path: '/supplier-returns/:id/edit',
                    element: gated(['SUPPLIER_RETURN_UPDATE'], <SupplierReturnEditPage />),
                  },
                  {
                    path: '/supplier-returns/:id',
                    element: gated(['SUPPLIER_RETURN_READ'], <SupplierReturnDetailPage />),
                  },
                  {
                    path: '/categories',
                    element: gated(['CATEGORY_READ', 'CATEGORY_MANAGE'], <CategoriesPage />),
                  },
                  {
                    path: '/categories/new',
                    element: gated(['CATEGORY_MANAGE'], <CategoryCreatePage />),
                  },
                  {
                    path: '/categories/:id',
                    element: gated(['CATEGORY_READ', 'CATEGORY_MANAGE'], <CategoryDetailPage />),
                  },
                  {
                    path: '/categories/:id/edit',
                    element: gated(['CATEGORY_MANAGE'], <CategoryEditPage />),
                  },
                  { path: '/products', element: gated(['PRODUCT_READ'], <ProductsPage />) },
                  {
                    path: '/products/new',
                    element: gated(['PRODUCT_CREATE'], <ProductCreatePage />),
                  },
                  {
                    path: '/products/:id',
                    element: gated(['PRODUCT_READ'], <ProductDetailPage />),
                  },
                  {
                    path: '/products/:id/edit',
                    element: gated(['PRODUCT_UPDATE'], <ProductEditPage />),
                  },
                  {
                    path: '/product-bundles',
                    element: gated(['BUNDLE_READ', 'BUNDLE_MANAGE'], <ProductBundlesPage />),
                  },
                  {
                    path: '/product-bundles/:id',
                    element: gated(['BUNDLE_READ', 'BUNDLE_MANAGE'], <ProductBundleDetailPage />),
                  },
                  {
                    path: '/bills-of-materials',
                    element: gated(['BOM_READ', 'BOM_MANAGE'], <BillsOfMaterialsPage />),
                  },
                  {
                    path: '/production-orders',
                    element: gated(['PRODUCTION_READ', 'PRODUCTION_MANAGE'], <ProductionOrdersPage />),
                  },
                  {
                    path: '/production-orders/:id',
                    element: gated(['PRODUCTION_READ', 'PRODUCTION_MANAGE'], <ProductionOrderDetailPage />),
                  },
                  { path: '/inventory', element: gated(['INVENTORY_READ'], <InventoryPage />) },
                  {
                    path: '/inventory/below-minimum',
                    element: gated(['INVENTORY_READ'], <InventoryBelowMinimumPage />),
                  },
                  {
                    path: '/inventory/movements',
                    element: gated(['INVENTORY_READ'], <InventoryMovementsPage />),
                  },
                  {
                    path: '/inventory/entries',
                    element: gated(['INVENTORY_MOVE'], <InventoryEntryPage />),
                  },
                  {
                    path: '/inventory/adjustments',
                    element: gated(['INVENTORY_ADJUST'], <InventoryAdjustmentPage />),
                  },
                  {
                    path: '/inventory/products/:productId',
                    element: gated(['INVENTORY_READ'], <InventoryProductDetailPage />),
                  },
                  {
                    path: '/sales',
                    element: gated(['SALE_READ', 'SALE_CREATE'], <SalesPage />),
                  },
                  {
                    path: '/sales/:id/edit',
                    element: gated(['SALE_CREATE'], <SaleDraftPage />),
                  },
                  {
                    path: '/sales/:id',
                    element: gated(['SALE_READ', 'SALE_CREATE'], <SaleDetailPage />),
                  },
                  {
                    path: '/reports',
                    element: gated(
                      [
                        'REPORT_READ',
                        'REPORT_STORE_READ',
                        'REPORT_MULTI_STORE_READ',
                        'REPORT_GLOBAL_READ',
                      ],
                      <ReportsPage />,
                    ),
                  },
                  {
                    path: '/analytics',
                    element: gated(['BI_ANALYTICS_READ', 'BI_ANALYTICS_MANAGE'], <AnalyticsPage />),
                  },
                  { path: '/audit-logs', element: gated(['AUDIT_READ'], <AuditLogsPage />) },
                  {
                    path: '/pdv/configuracoes',
                    element: gated(
                      ['POS_SETTINGS_READ', 'POS_SETTINGS_MANAGE'],
                      <PosSettingsAdminPage />,
                    ),
                  },
                  {
                    path: '/pdv/dashboard',
                    element: gated(['POS_DASHBOARD_READ', 'POS_REPORT_READ'], <PosDashboardPage />),
                  },
                  {
                    path: '/pdv/relatorios',
                    element: gated(['POS_REPORT_READ'], <PosReportsPage />),
                  },
                  {
                    path: '/pdv/auditoria',
                    element: gated(['POS_AUDIT_READ', 'AUDIT_READ'], <PosAuditPage />),
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: '/401', element: <UnauthorizedPage /> },
      { path: '/403', element: <ForbiddenPage /> },
      { path: '/500', element: <ServerErrorPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
