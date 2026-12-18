import { useEffect, useRef } from 'react'
import { FileText, FolderClosed, Image as ImageIcon, Paperclip, Sparkles } from 'lucide-react'
import type { AppSettings, ChatAttachment, Conversation, UploadKind } from '../../types'
import { Logo } from '../Logo'
import { ChatInput } from './ChatInput'
import { MessageItem } from './MessageItem'

interface ChatViewProps {
  conversation: Conversation | null
  settings: AppSettings
  onSend: (content: string, attachments: ChatAttachment[]) => void
  onRegenerate: (messageId: string) => void
  onFeedback: (messageId: string, feedback: 'up' | 'down') => void
  onPin: (messageId: string) => void
  onDeleteMessage: (messageId: string) => void
  onOpenUpload: (kind: UploadKind) => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
}

const actions: { kind: UploadKind; title: string; description: string; icon: typeof FileText }[] = [
  { kind: 'document', title: 'Documents', description: 'PDF, DOCX, TXT', icon: FileText },
  { kind: 'file', title: 'Files', description: 'Any file type', icon: Paperclip },
  { kind: 'image', title: 'Images', description: 'PNG, JPG, SVG', icon: ImageIcon },
  { kind: 'folder', title: 'Folders', description: 'Create & organize', icon: FolderClosed },
]

export function ChatView({
  conversation,
  settings,
  onSend,
  onRegenerate,
  onFeedback,
  onPin,
  onDeleteMessage,
  onOpenUpload,
  onNotify,
}: ChatViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const isEmpty = !conversation || conversation.messages.length === 0
  const messages = conversation?.messages ?? []

  useEffect(() => {
    if (!isEmpty && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [isEmpty, messages.length, messages[messages.length - 1]?.content])

  const composer = (
    <ChatInput onSend={onSend} onOpenUpload={onOpenUpload} onNotify={onNotify} enterToSend={settings.enterToSend} />
  )

  if (isEmpty) {
    return (
      <div className="chat-view chat-view-empty">
        <div className="empty-stage">
          <div className="empty-center">
            <div className="empty-brand">
              <Logo size="lg" showWordmark={false} />
              <Sparkles size={14} className="empty-sparkle" />
            </div>
            <h1>How can I help you today?</h1>
            <p>Ask questions, explore ideas, or work with your documents.</p>
            <div className="action-row" aria-label="Workspace actions">
              {actions.map((action) => (
                <button key={action.kind} type="button" className="action-card" onClick={() => onOpenUpload(action.kind)}>
                  <span className="action-icon"><action.icon size={17} /></span>
                  <span className="action-copy">
                    <strong>{action.title}</strong>
                    <small>{action.description}</small>
                  </span>
                </button>
              ))}
            </div>
            {composer}
            <div className="composer-note">
              <span>{settings.enterToSend ? 'Enter to send' : 'Ctrl/⌘ + Enter to send'}</span>
              <span className="note-divider" />
              <span>Shift + Enter for a new line</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-view">
      <div className="conversation-scroll" ref={scrollRef}>
        <div className={`message-list ${settings.density === 'compact' ? 'is-compact' : ''} ${settings.chatLayout === 'wide' ? 'is-wide' : ''}`}>
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              settings={settings}
              onFeedback={(feedback) => onFeedback(message.id, feedback)}
              onRegenerate={() => onRegenerate(message.id)}
              onPin={() => onPin(message.id)}
              onDelete={() => onDeleteMessage(message.id)}
              onNotify={onNotify}
            />
          ))}
        </div>
      </div>
      <div className="composer-dock">
        <div className="composer-dock-inner">{composer}</div>
        <div className="composer-note">
          <span>Nyra can make mistakes. Check important information.</span>
          <span>{settings.enterToSend ? 'Enter to send' : 'Ctrl/⌘ + Enter to send'}</span>
        </div>
      </div>
    </div>
  )
}
