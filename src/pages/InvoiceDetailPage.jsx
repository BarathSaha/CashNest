import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Printer } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/data/EmptyState'
import { ErrorState } from '../components/data/ErrorState'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { InvoicePreview } from '../features/invoices/InvoicePreview'
import { InvoiceStatusBadge } from '../features/invoices/InvoiceStatusBadge'
import { getInvoiceStatus } from '../features/invoices/invoiceSelectors'
import * as mockApi from '../services/mockApi'
import { calculateInvoiceTotals } from '../utils/calculations'
import '../features/invoices/print.css'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [loadStatus, setLoadStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoadStatus('loading')
    setError(null)
    mockApi
      .getInvoices()
      .then((rows) => {
        if (active) {
          setInvoices(rows)
          setLoadStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : 'The invoice could not be loaded.',
          )
          setLoadStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const invoice = useMemo(() => invoices.find((row) => row.id === id), [invoices, id])
  const totals = useMemo(() => (invoice ? calculateInvoiceTotals(invoice) : null), [invoice])

  if (loadStatus === 'loading') {
    return (
      <>
        <PageHeader title="Invoice" description="Loading invoice details." />
        <Skeleton className="h-[34rem] w-full" />
      </>
    )
  }

  if (loadStatus === 'error') {
    return (
      <>
        <PageHeader title="Invoice" description="Invoice details and a printable copy." />
        <ErrorState
          title="The invoice could not load"
          description={error}
          action={<Button onClick={() => setReloadKey((key) => key + 1)}>Try again</Button>}
        />
      </>
    )
  }

  if (!invoice || !totals) {
    return (
      <>
        <PageHeader
          title="Invoice not found"
          description="This invoice is not in the local register."
        />
        <EmptyState
          title="No invoice matches this link"
          description="It may have been cleared from this browser or the link may be incorrect."
          action={
            <Button variant="secondary" onClick={() => navigate('/invoices')}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to invoices
            </Button>
          }
        />
      </>
    )
  }

  return (
    <div className="invoice-print-root">
      <PageHeader
        title={invoice.number}
        description={`${invoice.client.name} · Invoice details and payment status.`}
        actions={
          <>
            <InvoiceStatusBadge status={getInvoiceStatus(invoice)} />
            <Button variant="secondary" onClick={() => window.print()} className="print-hide">
              <Printer aria-hidden="true" className="size-4" />
              Print invoice
            </Button>
            <Button variant="outline" onClick={() => navigate('/invoices')}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Invoices
            </Button>
          </>
        }
      />
      <div className="mx-auto max-w-4xl">
        <InvoicePreview invoice={invoice} totals={totals} />
      </div>
    </div>
  )
}
