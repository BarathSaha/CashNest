import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import ErrorBoundary from '../components/guards/ErrorBoundary'
import { AppShell } from '../components/layout/AppShell'
import { Skeleton } from '../components/ui/Skeleton'

const OverviewPage = lazy(() => import('../pages/OverviewPage'))
const TransactionsPage = lazy(() => import('../pages/TransactionsPage'))
const InvoicesPage = lazy(() => import('../pages/InvoicesPage'))
const NewInvoicePage = lazy(() => import('../pages/NewInvoicePage'))
const InvoiceDetailPage = lazy(() => import('../pages/InvoiceDetailPage'))
const BudgetsPage = lazy(() => import('../pages/BudgetsPage'))
const ReportsPage = lazy(() => import('../pages/ReportsPage'))
const SettingsPage = lazy(() => import('../pages/SettingsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

function RouteFallback() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="space-y-3">
        <Skeleton className="h-9 w-56 max-w-full" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="rule-double mt-5" />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  )
}

function lazyPage(Component) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Component />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/overview" replace /> },
      { path: 'overview', element: lazyPage(OverviewPage) },
      { path: 'transactions', element: lazyPage(TransactionsPage) },
      { path: 'invoices', element: lazyPage(InvoicesPage) },
      { path: 'invoices/new', element: lazyPage(NewInvoicePage) },
      { path: 'invoices/:id', element: lazyPage(InvoiceDetailPage) },
      { path: 'budgets', element: lazyPage(BudgetsPage) },
      { path: 'reports', element: lazyPage(ReportsPage) },
      { path: 'settings', element: lazyPage(SettingsPage) },
      { path: '*', element: lazyPage(NotFoundPage) },
    ],
  },
])
