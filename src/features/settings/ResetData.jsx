import { useState } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { clearAppStorage } from '../../services/storage'

export function ResetData({ onReset = () => window.location.reload() }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(null)

  function reset() {
    setError(null)
    if (!clearAppStorage()) {
      const message = 'Saved demo data could not be cleared from this browser.'
      setError(message)
      toast.error(message)
      return
    }

    toast.success('Demo data reset to its original seed values.')
    setOpen(false)
    onReset()
  }

  return (
    <section className="max-w-xl border border-rule bg-sheet p-5">
      <h2 className="font-display text-lg font-semibold text-ink">Reset demo data</h2>
      <p className="mt-1 text-sm leading-6 text-ink-muted">
        Remove saved transactions, invoices, budgets, theme, and currency preferences from this
        browser. The workspace reloads using its original demo data.
      </p>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-negative">
          {error}
        </p>
      ) : null}
      <Button variant="danger" className="mt-4" onClick={() => setOpen(true)}>
        <RotateCcw aria-hidden="true" className="size-4" />
        Reset demo data
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Reset all demo data?"
        description="This removes every LedgerLens change saved in this browser and cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Keep my data
            </Button>
            <Button variant="danger" onClick={reset}>
              <AlertTriangle aria-hidden="true" className="size-4" />
              Reset and reload
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-muted">
          Imported transactions, invoice drafts, budget edits, category changes, and preferences
          will be cleared. Seed data will load again after the page refreshes.
        </p>
      </Modal>
    </section>
  )
}
