import { Select } from '../../components/ui/Select'
import { useCurrency } from '../../app/providers'
import { formatDate } from '../../utils/formatters'

export function CurrencyPreference() {
  const { currency, setCurrency, availableCurrencies, rateTable, status, error } = useCurrency()

  return (
    <section className="max-w-xl border border-rule bg-sheet p-5">
      <h2 className="font-display text-lg font-semibold text-ink">Display currency</h2>
      <p className="mt-1 text-sm leading-6 text-ink-muted">
        Amounts are converted for display only using static demo rates. Imported transactions are
        stored in the ledger base currency; existing invoice currencies are preserved.
      </p>
      <Select
        label="Currency"
        value={currency}
        disabled={status !== 'ready'}
        onChange={(event) => setCurrency(event.target.value)}
        className="mt-4"
        hint={
          rateTable ? `Static demo rates · updated ${formatDate(rateTable.updatedAt)}` : undefined
        }
      >
        {availableCurrencies.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </Select>
      {status === 'error' ? (
        <p role="alert" className="mt-3 text-sm text-negative">
          {error}
        </p>
      ) : null}
    </section>
  )
}
