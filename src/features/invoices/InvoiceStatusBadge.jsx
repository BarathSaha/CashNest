import { Badge } from '../../components/ui/Badge'

const STATUS_PRESENTATION = {
  draft: { label: 'Draft', variant: 'neutral' },
  pending: { label: 'Sent', variant: 'info' },
  overdue: { label: 'Overdue', variant: 'negative' },
  paid: { label: 'Paid', variant: 'positive' },
}

export function InvoiceStatusBadge({ status }) {
  const presentation = STATUS_PRESENTATION[status] ?? STATUS_PRESENTATION.draft
  return <Badge variant={presentation.variant}>{presentation.label}</Badge>
}
