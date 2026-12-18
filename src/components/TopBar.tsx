import { PanelLeft, Pin } from 'lucide-react'
import type { ViewKey } from '../types'
import { IconButton } from './ui/IconButton'

interface TopBarProps {
  title: string
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onNavigate: (view: ViewKey) => void
}

export function TopBar({ title, sidebarOpen, onToggleSidebar, onNavigate }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <IconButton
          label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          onClick={onToggleSidebar}
        >
          <PanelLeft size={18} />
        </IconButton>
        <div className="topbar-title-group">
          <span className="topbar-title">{title}</span>
        </div>
      </div>

      <div className="topbar-right">
        <IconButton
          label="Upload"
          onClick={() => onNavigate('documents')}
        >
          <Pin size={18} />
        </IconButton>
      </div>
    </header>
  )
}
