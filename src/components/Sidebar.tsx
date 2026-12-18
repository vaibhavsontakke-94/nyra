import {
  FileText,
  FolderClosed,
  Image as ImageIcon,
  MessageSquare,
  MoreHorizontal,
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
  open: boolean
  onNavigate: (view: ViewKey) => void
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onClose: () => void
  onRenameConversation: (id: string) => void
  onDuplicateConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
}

const navItems: { view: ViewKey; label: string; icon: typeof MessageSquare }[] = [
  { view: 'chat', label: 'Chat', icon: MessageSquare },
  { view: 'documents', label: 'Documents', icon: FileText },
  { view: 'files', label: 'Files', icon: FolderClosed },
  { view: 'images', label: 'Images', icon: ImageIcon },
]

export function Sidebar({
  view,
  conversations,
  activeConversationId,
  open,
  onNavigate,
  onNewChat,
  onSelectConversation,
  onClose,
  onRenameConversation,
  onDuplicateConversation,
  onDeleteConversation,
}: SidebarProps) {
  const recent = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8)

  return (
    <>
      {open ? <button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} /> : null}
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="sidebar-top">
          <button type="button" className="sidebar-logo" onClick={onNewChat} data-tooltip="New chat">
            <Logo size="md" />
          </button>
          <IconButton label="Close navigation" tooltip="Close navigation" className="sidebar-close" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <button type="button" className="new-chat-btn" onClick={onNewChat} data-tooltip="New chat">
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
              onClick={() => onNavigate(item.view)}
            >
              <item.icon size={18} />
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-head">
            <span>Recent</span>
            <span className="section-count">{conversations.length}</span>
          </div>
          <div className="recent-list">
            {recent.length === 0 ? <span className="recent-empty">No conversations yet</span> : null}
            {recent.map((conversation) => (
              <div
                key={conversation.id}
                className={`recent-item ${activeConversationId === conversation.id && view === 'chat' ? 'is-active' : ''}`.trim()}
              >
                <button type="button" className="recent-main" onClick={() => onSelectConversation(conversation.id)}>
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
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </aside>
    </>
  )
}
