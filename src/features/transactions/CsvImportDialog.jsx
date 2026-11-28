import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { parseTransactionsCsv } from '../../utils/csv'
import { formatMoney } from '../../utils/money'

const PREVIEW_LIMIT = 8

export function CsvImportDialog({ open, onClose, categories, rateTable, onImport }) {
  const [fileName, setFileName] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    if (open) {
      setFileName('')
      setPreview(null)
      setError(null)
      setImporting(false)
    }
  }, [open])

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setPreview(null)
    setError(null)
    try {
      const text = await file.text()
      setPreview(parseTransactionsCsv(text, categories, rateTable))
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : 'The CSV file could not be read.')
    }
  }

  async function handleImport() {
    if (!preview?.rows.length) return
    setImporting(true)
    setError(null)
    try {
      const imported = await onImport(preview.rows)
      toast.success(
        `${imported.length} ${imported.length === 1 ? 'transaction' : 'transactions'} imported.`,
      )
      onClose()
    } catch (importError) {
      const message =
        importError instanceof Error ? importError.message : 'The CSV rows could not be imported.'
      setError(message)
      toast.error(message)
      setImporting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import transactions"
      description="Choose a CSV with date, payee, amount, type, and category columns. Amounts convert to the ledger base currency using static demo rates."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            loading={importing}
            disabled={!preview?.rows.length || importing}
          >
            Import {preview?.rows.length ?? 0} valid rows
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <label className="block text-sm font-medium text-ink">
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="mt-2 block min-h-11 w-full rounded-[3px] border border-rule-strong bg-sheet px-3 py-2 text-sm text-ink file:mr-3 file:min-h-8 file:rounded-[2px] file:border-0 file:bg-surface-2 file:px-3 file:font-medium file:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </label>

        {fileName ? <p className="text-xs text-ink-muted">Selected: {fileName}</p> : null}
        {error ? (
          <p role="alert" className="text-sm text-negative">
            {error}
          </p>
        ) : null}

        {preview ? (
          <>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="border border-positive/30 bg-positive-soft px-2.5 py-1 font-medium text-positive">
                {preview.rows.length} valid
              </span>
              <span
                className={`border px-2.5 py-1 font-medium ${preview.errors.length ? 'border-negative/30 bg-negative-soft text-negative' : 'border-rule bg-surface-2 text-ink-muted'}`}
              >
                {preview.errors.length} with errors
              </span>
            </div>

            {preview.rows.length > 0 ? (
              <div className="overflow-x-auto border border-rule">
                <table className="w-full min-w-[42rem] text-left text-xs">
                  <caption className="border-b border-rule px-3 py-2 text-left font-medium text-ink">
                    Preview of up to {PREVIEW_LIMIT} valid rows
                  </caption>
                  <thead className="bg-surface-2 text-ink-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2">
                        Date
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Payee
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Type
                      </th>
                      <th scope="col" className="px-3 py-2">
                        Category
                      </th>
                      <th scope="col" className="px-3 py-2 text-right">
                        Amount ({rateTable?.base ?? 'USD'})
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {preview.rows.slice(0, PREVIEW_LIMIT).map((row, index) => (
                      <tr key={`${row.date}-${row.payee}-${index}`}>
                        <td className="whitespace-nowrap px-3 py-2">{row.date}</td>
                        <td className="max-w-40 truncate px-3 py-2">{row.payee}</td>
                        <td className="px-3 py-2 capitalize">{row.type}</td>
                        <td className="px-3 py-2">
                          {categories.find((category) => category.id === row.categoryId)?.name}
                        </td>
                        <td className="nums px-3 py-2 text-right">
                          {formatMoney(row.amountMinor, { currency: rateTable?.base ?? 'USD' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.rows.length > PREVIEW_LIMIT ? (
                  <p className="border-t border-rule px-3 py-2 text-xs text-ink-muted">
                    Showing {PREVIEW_LIMIT} of {preview.rows.length} valid rows.
                  </p>
                ) : null}
              </div>
            ) : null}

            {preview.errors.length > 0 ? (
              <section
                aria-label="CSV error rows"
                className="border border-negative/30 bg-negative-soft/40 p-3"
              >
                <h3 className="text-sm font-semibold text-negative">Rows that need attention</h3>
                <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto text-xs text-ink">
                  {preview.errors.map((item, index) => (
                    <li key={`${item.row ?? 'header'}-${index}`}>
                      <span className="font-semibold">
                        {item.row === null ? 'Header' : `Row ${item.row}`}:
                      </span>{' '}
                      {item.message}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </Modal>
  )
}
