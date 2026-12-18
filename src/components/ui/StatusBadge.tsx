import type { ItemStatus } from '../../types'

export function StatusBadge({ status }: { status: ItemStatus }) {
  const labels: Record<ItemStatus, string> = {
    ready: 'Ready',
    uploading: 'Uploading',
    processing: 'Processing',
    failed: 'Failed',
  }

  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" />
      {labels[status]}
    </span>
  )
}
