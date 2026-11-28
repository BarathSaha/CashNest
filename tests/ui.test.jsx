import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { Button } from '../src/components/ui/Button'
import { Input } from '../src/components/ui/Input'
import { Modal } from '../src/components/ui/Modal'
import { Select } from '../src/components/ui/Select'
import { Tabs } from '../src/components/ui/Tabs'
import { Brand } from '../src/components/layout/Brand'

describe('Brand', () => {
  it('uses the cash-nest name for its visible and accessible branding', () => {
    render(
      <MemoryRouter>
        <Brand />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'cash-nest overview' })).toBeInTheDocument()
    expect(screen.getByText('cash-nest')).toBeInTheDocument()
  })
})

describe('Button', () => {
  it('exposes a busy, disabled state while loading', () => {
    render(<Button loading>Save invoice</Button>)
    const button = screen.getByRole('button', { name: 'Save invoice' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})

describe('Input', () => {
  it('ties the label, hint, and error to the input', () => {
    render(<Input label="Amount" hint="Use your bank amount" error="Enter a valid amount" />)
    const input = screen.getByLabelText('Amount')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a valid amount')
  })
})

describe('Select', () => {
  it('renders options and links its label', () => {
    render(
      <Select label="Category" defaultValue="travel">
        <option value="travel">Travel</option>
        <option value="software">Software</option>
      </Select>,
    )
    expect(screen.getByLabelText('Category')).toHaveValue('travel')
    expect(screen.getByRole('option', { name: 'Software' })).toBeInTheDocument()
  })
})

describe('Tabs', () => {
  const tabs = [
    { value: 'one', label: 'One', content: <p>Panel one</p> },
    { value: 'two', label: 'Two', content: <p>Panel two</p> },
    { value: 'three', label: 'Three', content: <p>Panel three</p> },
  ]

  it('supports arrow key navigation and wrapped focus', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} label="Sections" />)

    const first = screen.getByRole('tab', { name: 'One' })
    expect(first).toHaveAttribute('aria-selected', 'true')
    first.focus()

    await user.keyboard('{ArrowLeft}')
    const last = screen.getByRole('tab', { name: 'Three' })
    expect(last).toHaveAttribute('aria-selected', 'true')
    expect(last).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel three')

    await user.keyboard('{Home}')
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(first).toHaveFocus()
  })
})

describe('Modal', () => {
  function Harness() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open dialog
        </button>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Edit budget"
          description="Set a monthly limit."
          footer={<button type="button">Save</button>}
        >
          <button type="button">First action</button>
        </Modal>
      </>
    )
  }

  it('traps focus, closes on Escape, and restores focus', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const trigger = screen.getByRole('button', { name: 'Open dialog' })
    await user.click(trigger)

    expect(screen.getByRole('dialog', { name: 'Edit budget' })).toBeInTheDocument()
    const closeButton = screen.getByRole('button', { name: 'Close dialog' })
    await waitFor(() => expect(closeButton).toHaveFocus())
    expect(document.body.style.overflow).toBe('hidden')

    screen.getByRole('button', { name: 'Save' }).focus()
    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})
