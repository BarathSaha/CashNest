import {
  ArrowLeftRight,
  BarChart3,
  FileText,
  LayoutDashboard,
  Settings,
  Wallet,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

export const SYSTEM_NAV = [{ to: '/settings', label: 'Settings', icon: Settings }]

export const MOBILE_NAV = NAV_ITEMS

const STATIC_TITLES = {
  '/overview': 'Overview',
  '/transactions': 'Transactions',
  '/invoices': 'Invoices',
  '/budgets': 'Budgets',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

export function getPageTitle(pathname) {
  if (STATIC_TITLES[pathname]) return STATIC_TITLES[pathname]
  if (pathname === '/invoices/new') return 'New invoice'
  if (pathname.startsWith('/invoices/')) return 'Invoice'
  return 'Page not found'
}
