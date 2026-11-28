import { useId, useRef, useState } from 'react'
import { cn } from '../../utils/cn'

export function Tabs({
  tabs = [],
  value,
  defaultValue,
  onValueChange,
  label,
  className,
  panelClassName,
}) {
  const [internalValue, setInternalValue] = useState(() => defaultValue ?? tabs[0]?.value)
  const baseId = useId()
  const tabRefs = useRef([])
  const activeValue = value ?? internalValue ?? tabs[0]?.value
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.value === activeValue),
  )

  function selectTab(nextValue) {
    if (value === undefined) setInternalValue(nextValue)
    onValueChange?.(nextValue)
  }

  function handleKeyDown(event, index) {
    const lastIndex = tabs.length - 1
    let nextIndex = null

    if (event.key === 'ArrowRight') nextIndex = index === lastIndex ? 0 : index + 1
    if (event.key === 'ArrowLeft') nextIndex = index === 0 ? lastIndex : index - 1
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = lastIndex

    if (nextIndex === null) return

    event.preventDefault()
    const nextTab = tabs[nextIndex]
    selectTab(nextTab.value)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-rule">
        {tabs.map((tab, index) => {
          const selected = index === activeIndex
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(tab.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'relative -mb-px inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-medium text-ink-muted transition-colors hover:text-ink',
                selected ? 'border-primary text-ink' : null,
              )}
            >
              {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
              {tab.label}
            </button>
          )
        })}
      </div>

      {tabs.map((tab, index) => (
        <div
          key={tab.value}
          role="tabpanel"
          id={`${baseId}-panel-${index}`}
          aria-labelledby={`${baseId}-tab-${index}`}
          tabIndex={0}
          hidden={index !== activeIndex}
          className={cn('pt-4', panelClassName)}
        >
          {index === activeIndex ? tab.content : null}
        </div>
      ))}
    </div>
  )
}
