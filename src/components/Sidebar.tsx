import {
  FileText,
  FolderClosed,
  Image as ImageIcon,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Settings,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react'
import type { Conversation, ViewKey } from '../types'
import { relativeDate } from '../utils'
import { Logo } from './Logo'
import { Dropdown } from './ui/Dropdown'
import { IconButton } from './ui/IconButton'

interface SidebarProps {
  view: ViewKey
  conversations: Conversation[]
  activeConversationId: string | null
  collapsed: boolean
  mobileOpen: boolean
  onNavigate: (view: ViewKey) => void
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onToggleCollapse: () => void
  onCloseMobile: () => void
  onRenameConversation: (id: string) => void
  onDuplicateConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
}

const navItems: { view: ViewKey; label: string; icon: typeof MessageSquare; hint: string }[] = [
  { view: 'chat', label: 'Chat', icon: MessageSquare, hint: '⌘ 1' },
  { view: 'documents', label: 'Documents', icon: FileText, hint: '⌘ 2' },
  { view: 'files', label: 'Files', icon: FolderClosed, hint: '⌘ 3' },
  { view: 'images', label: 'Images', icon: ImageIcon, hint: '⌘ 4' },
]

export function Sidebar({
  view,
  conversations,
  activeConversationId,
  collapsed,
  mobileOpen,
  onNavigate,
  onNewChat,
  onSelectConversation,
  onToggleCollapse,
  onCloseMobile,
  onRenameConversation,
  onDuplicateConversation,
  onDeleteConversation,
}: SidebarProps) {
  const recent = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8)

  return (
    <>
      {mobileOpen ? <button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={onCloseMobile} /> : null}
      <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
        <div className="sidebar-top">
          <button type="button" className="sidebar-logo" onClick={onNewChat} data-tooltip="New chat">
            <Logo size="md" />
          </button>
          <IconButton
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            tooltip={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="sidebar-collapse"
            onClick={onToggleCollapse}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </IconButton>
          <IconButton label="Close navigation" className="sidebar-mobile-close" onClick={onCloseMobile}>
            <X size={18} />
          </IconButton>
        </div>

        <button type="button" className="new-chat-btn" onClick={onNewChat} data-tooltip="New chat · Ctrl/⌘ + Shift + O">
          <SquarePen size={17} />
          <span>New chat</span>
          <kbd>⇧⌘O</kbd>
        </button>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              className={`nav-item ${view === item.view ? 'is-active' : ''}`.trim()}
              data-tooltip={collapsed ? item.label : undefined}
              onClick={() => onNavigate(item.view)}
            >
              <item.icon size={18} />
              <span className="nav-label">{item.label}</span>
              {!collapsed ? <span className="nav-hint">{item.hint}</span> : null}
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-head">
            <span>Recent</span>
            {!collapsed ? <span className="section-count">{conversations.length}</span> : null}
          </div>
          <div className="recent-list">
            {recent.map((conversation) => (
              <div
                key={conversation.id}
                className={`recent-item ${activeConversationId === conversation.id && view === 'chat' ? 'is-active' : ''}`.trim()}
              >
                <button
                  type="button"
                  className="recent-main"
                  onClick={() => onSelectConversation(conversation.id)}
                  data-tooltip={collapsed ? conversation.title : undefined}
                >
                  <MessageSquare size={15} className="recent-icon" />
                  <span className="recent-copy">
                    <span className="recent-title">{conversation.title}</span>
                    <span className="recent-date">{relativeDate(conversation.updatedAt)}</span>
                  </span>
                </button>
                <Dropdown
                  label={`Options for ${conversation.title}`}
                  trigger={<MoreHorizontal size={15} />}
                  items={[
                    { label: 'Rename', icon: <Pencil size={14} />, onSelect: () => onRenameConversation(conversation.id) },
                    { label: 'Duplicate', icon: <Plus size={14} />, onSelect: () => onDuplicateConversation(conversation.id) },
                    { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onSelect: () => onDeleteConversation(conversation.id) },
                  ]}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            className={`settings-btn ${view === 'settings' ? 'is-active' : ''}`.trim()}
            onClick={() => onNavigate('settings')}
            data-tooltip={collapsed ? 'Settings' : undefined}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <span className="sidebar-status"><span className="status-dot" /> Local workspace</span>
        </div>
      </aside>
    </>
  )
}
