import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  tooltip?: string
  active?: boolean
  children: ReactNode
}

export function IconButton({ label, tooltip, active, className = '', children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-btn ${active ? 'is-active' : ''} ${className}`.trim()}
      aria-label={label}
      data-tooltip={tooltip ?? label}
      {...props}
    >
      {children}
    </button>
  )
}
