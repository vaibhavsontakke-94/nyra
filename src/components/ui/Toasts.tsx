import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { IconButton } from './IconButton'
import type { ToastItem } from '../../types'

interface ToastsProps {
  items: ToastItem[]
  onDismiss: (id: string) => void
}

export function Toasts({ items, onDismiss }: ToastsProps) {
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {items.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          {toast.tone === 'success' ? <CheckCircle2 size={16} /> : null}
          {toast.tone === 'error' ? <AlertCircle size={16} /> : null}
          {toast.tone === 'default' ? <Info size={16} /> : null}
          <span>{toast.message}</span>
          <IconButton label="Dismiss notification" onClick={() => onDismiss(toast.id)}>
            <X size={14} />
          </IconButton>
        </div>
      ))}
    </div>
  )
}
