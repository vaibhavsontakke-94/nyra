import type { ReactNode } from 'react'
import { Button } from '../ui/Button'

interface EmptyWorkspaceProps {
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  compact?: boolean
}

export function EmptyWorkspace({ icon, title, description, actionLabel, onAction, compact }: EmptyWorkspaceProps) {
  return (
    <div className={`empty-workspace ${compact ? 'is-compact' : ''}`.trim()}>
      <span className="empty-workspace-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction ? <Button variant="secondary" onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  )
}
