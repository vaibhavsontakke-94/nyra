import { useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  MoreHorizontal,
  Moon,
  PanelLeft,
  Pencil,
  Search,
  Sparkles,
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
  resolvedTheme: ResolvedTheme
  onToggleSidebar: () => void
  onNewChat: () => void
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
  onThemeToggle: () => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
}

const models = [
  { name: 'Nyra 1.5', description: 'Balanced · Default' },
  { name: 'Nyra Fast', description: 'Quick answers' },
  { name: 'Nyra Vision', description: 'Images and files' },
]

export function TopBar({
  view,
  title,
  hasConversation,
  resolvedTheme,
  onToggleSidebar,
  onNewChat,
  onRename,
  onDuplicate,
  onDelete,
  onThemeToggle,
  onNotify,
}: TopBarProps) {
  const [model, setModel] = useState(models[0].name)
  const isChat = view === 'chat'

  const focusSearch = () => {
    window.dispatchEvent(new Event(isChat ? 'nyra:focus-composer' : 'nyra:focus-search'))
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <IconButton label="Toggle navigation" tooltip="Toggle navigation" onClick={onToggleSidebar}>
          <PanelLeft size={18} />
        </IconButton>
        <div className="topbar-title-group">
          <span className="topbar-title">{title}</span>
          <span className="topbar-status">
            <span className="status-dot" />
            {isChat ? 'Ready' : 'Workspace'}
          </span>
        </div>
      </div>

      <div className="topbar-right">
        {isChat ? (
          <Dropdown
            label="Select model"
            align="right"
            className="model-select"
            trigger={
              <>
                <Sparkles size={15} />
                <span>{model}</span>
                <ChevronDown size={13} />
              </>
            }
            items={models.map((item) => ({
              label: item.name,
              hint: item.description,
              icon: model === item.name ? <Check size={14} /> : <span className="menu-spacer" />,
              onSelect: () => {
                setModel(item.name)
                onNotify(`${item.name} selected (UI demo)`)
              },
            }))}
          />
        ) : null}

        <IconButton
          label="Search"
          tooltip="Search · Ctrl/⌘ K"
          onClick={() => {
            focusSearch()
            onNotify(isChat ? 'Composer focused' : 'Search focused')
          }}
        >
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
