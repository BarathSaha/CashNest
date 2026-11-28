import { PageHeader } from '../layout/PageHeader'
import { EmptyState } from './EmptyState'

export function PlannedPage({
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
  features = [],
  actions,
}) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />

        {features.length > 0 ? (
          <section className="border border-rule bg-sheet">
            <div className="border-b border-rule px-5 py-4">
              <h2 className="font-display text-base font-semibold text-ink">Planned here</h2>
            </div>
            <ul className="divide-y divide-rule">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 px-5 py-3 text-sm text-ink-muted">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-rule-strong" />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  )
}
