import { NavLink } from 'react-router-dom'
import { NAV_ITEMS, SYSTEM_NAV } from '../../app/navigation'
import { Badge } from '../ui/Badge'
import { Brand } from './Brand'

function NavGroup({ label, items }) {
  return (
    <div>
      <p className="px-3 pb-2 text-xs font-medium text-ink-faint">{label}</p>
      <ul className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink to={item.to} className="nav-link">
                <Icon aria-hidden="true" className="nav-icon size-4.5" />
                {item.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-rule bg-sheet lg:flex">
      <div className="flex h-16 items-center border-b border-rule px-4">
        <Brand />
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-2 py-5">
        <NavGroup label="Workspace" items={NAV_ITEMS} />
        <div className="mt-6">
          <NavGroup label="System" items={SYSTEM_NAV} />
        </div>
      </nav>

      <div className="border-t border-rule p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-ink-muted">Demo workspace</span>
          <Badge variant="positive" dot>
            Local
          </Badge>
        </div>
        <p className="mt-2 text-xs leading-5 text-ink-faint">
          Your ledger stays in this browser. Nothing is uploaded.
        </p>
      </div>
    </aside>
  )
}
