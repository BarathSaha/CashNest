import { Link, useLocation } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { getPageTitle } from '../../app/navigation'
import { ThemeToggle } from '../../features/settings/ThemeToggle'
import { Brand } from './Brand'

export function Topbar() {
  const { pathname } = useLocation()
  const title = getPageTitle(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-rule bg-sheet px-4 sm:px-6">
      <div className="lg:hidden">
        <Brand />
      </div>

      <nav aria-label="Breadcrumb" className="hidden lg:block">
        <ol className="flex items-center gap-2 text-sm">
          <li className="text-ink-faint">Workspace</li>
          <li aria-hidden="true" className="text-rule-strong">
            /
          </li>
          <li aria-current="page" className="font-medium text-ink">
            {title}
          </li>
        </ol>
      </nav>

      <div className="ml-auto flex items-center gap-1">
        <span className="mr-2 hidden items-center gap-2 text-xs text-ink-faint md:flex">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-positive" />
          Local-first
        </span>
        <ThemeToggle />
        <Link
          to="/settings"
          aria-label="Settings"
          className="inline-flex size-11 items-center justify-center rounded-[3px] text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <Settings aria-hidden="true" className="size-4.5" />
        </Link>
      </div>
    </header>
  )
}
