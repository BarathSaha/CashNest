import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getPageTitle } from '../../app/navigation'
import { MobileNav } from './MobileNav'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = `${getPageTitle(pathname)} \u00b7 LedgerLens`
  }, [pathname])

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <Topbar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12"
        >
          <div className="mx-auto w-full max-w-[75rem]">
            <Outlet />
          </div>
        </main>
        <MobileNav />
      </div>
    </div>
  )
}
