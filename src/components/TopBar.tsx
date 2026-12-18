import { PanelLeft } from 'lucide-react'
import { IconButton } from './ui/IconButton'

interface TopBarProps {
  title: string
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

export function TopBar({ title, sidebarOpen, onToggleSidebar }: TopBarProps) {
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
    </header>
  )
}
