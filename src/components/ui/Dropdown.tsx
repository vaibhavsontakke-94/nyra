import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export interface MenuItem {
  label: string
  icon?: ReactNode
  hint?: string
  danger?: boolean
  disabled?: boolean
  onSelect: () => void
}

interface DropdownProps {
  trigger: ReactNode
  items: MenuItem[]
  align?: 'left' | 'right'
  label: string
  className?: string
  showChevron?: boolean
}

export function Dropdown({ trigger, items, align = 'right', label, className = '', showChevron }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className={`dropdown ${className}`.trim()} ref={rootRef}>
      <button
        type="button"
        className={`dropdown-trigger ${open ? 'is-open' : ''}`.trim()}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {trigger}
        {showChevron ? <ChevronDown size={14} className={open ? 'chevron-open' : ''} /> : null}
      </button>
      {open ? (
        <div className={`dropdown-menu dropdown-${align}`} role="menu">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={`dropdown-item ${item.danger ? 'is-danger' : ''}`.trim()}
              disabled={item.disabled}
              onClick={() => {
                item.onSelect()
                setOpen(false)
              }}
            >
              {item.icon ? <span className="dropdown-item-icon">{item.icon}</span> : null}
              <span className="dropdown-item-label">{item.label}</span>
              {item.hint ? <span className="dropdown-item-hint">{item.hint}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
