import { useState } from 'react'
import {
  Check,
  Copy,
  MoreHorizontal,
  Pin,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import type { AppSettings, ChatMessage } from '../../types'
import { copyText, formatTime } from '../../utils'
import { Dropdown } from '../ui/Dropdown'
import { Logo } from '../Logo'
import { MarkdownRenderer } from './MarkdownRenderer'

interface MessageItemProps {
  message: ChatMessage
  settings: AppSettings
  onFeedback: (feedback: 'up' | 'down') => void
  onRegenerate: () => void
  onPin: () => void
  onDelete: () => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
}

export function MessageItem({
  message,
  settings,
  onFeedback,
  onRegenerate,
  onPin,
  onDelete,
  onNotify,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  const handleCopy = async () => {
    const success = await copyText(message.content)
    if (success) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
      onNotify('Message copied to clipboard', 'success')
    } else {
      onNotify('Could not copy this message', 'error')
    }
  }

  return (
    <article className={`message-row ${isUser ? 'message-user' : 'message-assistant'} ${message.pending ? 'is-pending' : ''}`}>
      {!isUser ? <div className="message-avatar"><Logo size="sm" showWordmark={false} /></div> : null}
      <div className="message-main">
        <div className="message-meta">
          <span>{isUser ? 'You' : 'Nyra'}</span>
          {settings.showTimestamps ? <span className="message-time">{formatTime(message.createdAt)}</span> : null}
          {message.pinned ? <span className="message-pinned"><Pin size={11} /> Pinned</span> : null}
        </div>

        {message.pending ? (
          <div className="typing-indicator" aria-label="Nyra is responding">
            <span /><span /><span />
          </div>
        ) : (
          <>
            {message.attachments?.length ? (
              <div className="message-attachments">
                {message.attachments.map((attachment) => (
                  <span key={attachment.id} className="message-attachment">{attachment.name}</span>
                ))}
              </div>
            ) : null}
            {isUser ? (
              <div className="user-bubble">{message.content}</div>
            ) : (
              <div className={`assistant-content ${settings.responseWidth === 'wide' ? 'is-wide' : ''}`}>
                <MarkdownRenderer
                  content={message.content}
                  showCitations={settings.showCitations}
                  onCitation={(reference) => onNotify(`Reference ${reference} is shown here as a UI demo`)}
                />
              </div>
            )}
          </>
        )}

        {!message.pending ? (
          <div className="message-actions">
            <button type="button" className="message-action" onClick={handleCopy} data-tooltip="Copy message" aria-label="Copy message">
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            {!isUser ? (
              <>
                <button
                  type="button"
                  className={`message-action ${message.feedback === 'up' ? 'is-selected' : ''}`.trim()}
                  onClick={() => onFeedback('up')}
                  data-tooltip="Good response"
                  aria-label="Good response"
                >
                  <ThumbsUp size={14} />
                </button>
                <button
                  type="button"
                  className={`message-action ${message.feedback === 'down' ? 'is-selected' : ''}`.trim()}
                  onClick={() => onFeedback('down')}
                  data-tooltip="Bad response"
                  aria-label="Bad response"
                >
                  <ThumbsDown size={14} />
                </button>
              </>
            ) : null}
            <Dropdown
              label="Message options"
              align="left"
              trigger={<MoreHorizontal size={15} />}
              items={[
                ...(isUser
                  ? []
                  : [
                      { label: 'Regenerate', icon: <RefreshCw size={14} />, onSelect: onRegenerate },
                      { label: message.pinned ? 'Unpin message' : 'Pin message', icon: <Pin size={14} />, onSelect: onPin },
                    ]),
                {
                  label: 'Report issue',
                  icon: <TriangleAlert size={14} />,
                  onSelect: () => onNotify('Thanks — this is a frontend demo, no report was sent'),
                },
                { label: 'Delete message', icon: <Trash2 size={14} />, danger: true, onSelect: onDelete },
              ]}
            />
          </div>
        ) : null}
      </div>
    </article>
  )
}
