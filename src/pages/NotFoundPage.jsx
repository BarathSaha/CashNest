import { Link } from 'react-router-dom'

const PRIMARY_LINK =
  'inline-flex min-h-11 items-center justify-center rounded-[3px] border border-primary bg-primary px-4 text-sm font-medium text-primary-ink transition-colors hover:border-primary-hover hover:bg-primary-hover'
const SECONDARY_LINK =
  'inline-flex min-h-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="border border-rule bg-sheet">
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3">
          <span className="text-sm text-ink-muted">Page not found</span>
          <span className="nums text-sm text-ink-faint">404</span>
        </div>

        <div className="px-5 py-8 sm:px-8 sm:py-10">
          <p className="nums font-display text-6xl font-semibold tracking-[-0.04em] text-ink sm:text-7xl">
            404
          </p>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
            This page is not in the ledger.
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
            The address may be mistyped, or the page may have moved. Nothing in your workspace was
            changed.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/overview" className={PRIMARY_LINK}>
              Go to overview
            </Link>
            <Link to="/transactions" className={SECONDARY_LINK}>
              View transactions
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
