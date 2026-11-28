import { Link } from 'react-router-dom'

export function Brand() {
  return (
    <Link
      to="/overview"
      className="inline-flex min-h-11 items-center gap-2.5 rounded-[3px]"
      aria-label="LedgerLens overview"
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-[2px] border border-rule-strong bg-sheet text-ink"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path
            d="M3 4.5h12M3 9h12M3 13.5h7"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="square"
          />
          <rect x="12" y="11.5" width="3" height="4" fill="var(--ll-positive)" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
          LedgerLens
        </span>
        <span className="mt-1 text-[11px] leading-none text-ink-faint">Finance workspace</span>
      </span>
    </Link>
  )
}
