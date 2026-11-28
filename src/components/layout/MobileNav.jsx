import { NavLink } from 'react-router-dom'
import { MOBILE_NAV } from '../../app/navigation'

export function MobileNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-sheet pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="flex items-stretch px-1">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to} className="flex flex-1">
              <NavLink to={item.to} className="mobile-nav-link">
                <span aria-hidden="true" className="mobile-nav-indicator" />
                <Icon aria-hidden="true" className="size-5" />
                {item.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
