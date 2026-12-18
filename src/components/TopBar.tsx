import {
  Copy,
  MoreHorizontal,
  Moon,
  PanelLeft,
  Pencil,
  Search,
  SquarePen,
  Sun,
  Trash2,
} from 'lucide-react'
import type { ResolvedTheme, ViewKey } from '../types'
import { Dropdown } from './ui/Dropdown'
import { IconButton } from './ui/IconButton'

interface TopBarProps {
  view: ViewKey
  title: string
  hasConversation: boolean
  sidebarOpen: boolean
  resolvedTheme: ResolvedTheme
  onToggleSidebar: () => void
  onNewChat: () => void
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
  onThemeToggle: () => void
}

export function TopBar({
  view,
  title,
  hasConversation,
  sidebarOpen,
  resolvedTheme,
  onToggleSidebar,
  onNewChat,
  onRename,
  onDuplicate,
  onDelete,
  onThemeToggle,
}: TopBarProps) {
  const isChat = view === 'chat'

  const focusSearch = () => {
    window.dispatchEvent(new Event(isChat ? 'nyra:focus-composer' : 'nyra:focus-search'))
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <IconButton
          label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          tooltip={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          onClick={onToggleSidebar}
        >
          <PanelLeft size={18} />
        </IconButton>
        <div className="topbar-title-group">
          <span className="topbar-title">{title}</span>
        </div>
      </div>

      <div className="topbar-right">
        <IconButton label="Search" tooltip="Search · Ctrl/⌘ K" onClick={focusSearch}>
          <Search size={18} />
        </IconButton>

        <IconButton
          label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          tooltip={resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
          onClick={onThemeToggle}
        >
          {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </IconButton>

        {isChat ? (
          <>
            <IconButton label="New chat" tooltip="New chat · Ctrl/⌘ + Shift + O" onClick={onNewChat}>
              <SquarePen size={18} />
            </IconButton>
            <Dropdown
              label="Chat actions"
              align="right"
              trigger={<MoreHorizontal size={18} />}
              items={[
                { label: 'Rename chat', icon: <Pencil size={14} />, disabled: !hasConversation, onSelect: onRename },
                { label: 'Duplicate chat', icon: <Copy size={14} />, disabled: !hasConversation, onSelect: onDuplicate },
                { label: 'Delete chat', icon: <Trash2 size={14} />, danger: true, disabled: !hasConversation, onSelect: onDelete },
              ]}
            />
          </>
        ) : null}
      </div>
    </header>
  )
}
