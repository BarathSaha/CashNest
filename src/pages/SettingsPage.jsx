import { Coins, Database, Sun } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import { ThemePreference } from '../features/settings/ThemeToggle'
import { CurrencyPreference } from '../features/settings/CurrencyPreference'
import { ResetData } from '../features/settings/ResetData'

export default function SettingsPage() {
  const tabs = [
    {
      value: 'appearance',
      label: 'Appearance',
      icon: Sun,
      content: (
        <div className="max-w-xl border border-rule bg-sheet p-5">
          <ThemePreference />
        </div>
      ),
    },
    {
      value: 'data',
      label: 'Data',
      icon: Database,
      content: <ResetData />,
    },
    {
      value: 'currency',
      label: 'Currency',
      icon: Coins,
      content: <CurrencyPreference />,
    },
  ]

  return (
    <>
      <PageHeader
        title="Settings"
        description="Control how LedgerLens looks and where its demo data lives."
      />

      <Tabs tabs={tabs} defaultValue="appearance" label="Settings sections" className="max-w-3xl" />
    </>
  )
}
