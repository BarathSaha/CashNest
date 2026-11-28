import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

export default function ErrorBoundary() {
  const error = useRouteError()

  let message = 'An unexpected error stopped this page.'
  if (isRouteErrorResponse(error)) {
    message = `${error.status} ${error.statusText}`
  } else if (error instanceof Error && error.message) {
    message = error.message
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-lg border border-rule bg-sheet p-6 sm:p-8">
        <span className="inline-flex size-10 items-center justify-center rounded-[2px] border border-negative/30 bg-negative-soft text-negative">
          <AlertTriangle aria-hidden="true" className="size-5" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          The ledger hit a snag.
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          This page could not be shown. Your saved data is untouched.
        </p>
        <p className="mt-3 break-words border border-rule bg-surface-2 px-3 py-2 text-xs text-ink-muted">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center justify-center rounded-[3px] border border-primary bg-primary px-4 text-sm font-medium text-primary-ink transition-colors hover:border-primary-hover hover:bg-primary-hover"
          >
            Reload page
          </button>
          <a
            href="/overview"
            className="inline-flex min-h-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
          >
            Back to overview
          </a>
        </div>
      </div>
    </div>
  )
}
