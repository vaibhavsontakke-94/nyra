import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import {
  ArrowUp,
  File as FileIcon,
  FileText,
  FolderClosed,
  Image as ImageIcon,
  Loader2,
  Mic,
  Paperclip,
  Plus,
  Square,
  X,
} from 'lucide-react'
import type { ChatAttachment, UploadKind } from '../../types'
import { formatBytes, uid } from '../../utils'

interface ChatInputProps {
  onSend: (content: string, attachments: ChatAttachment[]) => void
  onOpenUpload: (kind: UploadKind) => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
  enterToSend: boolean
}

const plusItems: { kind: UploadKind; label: string; hint: string; icon: typeof FileText }[] = [
  { kind: 'document', label: 'Upload document', hint: 'PDF, DOCX, TXT', icon: FileText },
  { kind: 'file', label: 'Upload file', hint: 'Any file type', icon: FileIcon },
  { kind: 'image', label: 'Upload image', hint: 'PNG, JPG, SVG', icon: ImageIcon },
  { kind: 'folder', label: 'Select folder', hint: 'Organize your work', icon: FolderClosed },
]

export function ChatInput({ onSend, onOpenUpload, onNotify, enterToSend }: ChatInputProps) {
  const [value, setValue] = useState('')
  const [attachments, setAttachments] = useState<ChatAttachment[]>([])
  const [plusOpen, setPlusOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [recording, setRecording] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const plusRef = useRef<HTMLDivElement>(null)
  const voiceTimer = useRef<number | null>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`
  }, [value])

  useEffect(() => {
    const focusComposer = () => textareaRef.current?.focus()
    window.addEventListener('nyra:focus-composer', focusComposer)
    return () => window.removeEventListener('nyra:focus-composer', focusComposer)
  }, [])

  useEffect(() => {
    if (!plusOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!plusRef.current?.contains(event.target as Node)) setPlusOpen(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setPlusOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [plusOpen])

  useEffect(() => {
    return () => {
      if (voiceTimer.current) window.clearTimeout(voiceTimer.current)
    }
  }, [])

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    const added = files.map((file) => ({ id: uid(), name: file.name, size: file.size, type: file.type }))
    if (added.length) {
      setAttachments((current) => [...current, ...added])
      onNotify(`${added.length} attachment${added.length > 1 ? 's' : ''} added to this message`, 'success')
    }
    event.target.value = ''
  }

  const stopRecording = (insertTranscript: boolean) => {
    if (voiceTimer.current) window.clearTimeout(voiceTimer.current)
    voiceTimer.current = null
    setRecording(false)
    if (insertTranscript) {
      setValue((current) =>
        current
          ? `${current.trimEnd()} Summarize this and highlight the key decisions.`
          : 'Summarize this and highlight the key decisions.',
      )
      onNotify('Voice input text added (visual demo)')
      textareaRef.current?.focus()
    }
  }

  const send = () => {
    const content = value.trim()
    if ((!content && !attachments.length) || busy) return
    onSend(content || 'Attached file', attachments)
    setValue('')
    setAttachments([])
    setBusy(true)
    if (recording) stopRecording(false)
    window.setTimeout(() => setBusy(false), 700)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      if (enterToSend) {
        event.preventDefault()
        send()
      } else if (event.metaKey || event.ctrlKey) {
        event.preventDefault()
        send()
      }
    }
  }

  const canSend = Boolean(value.trim() || attachments.length) && !busy

  return (
    <div className={`composer ${busy ? 'is-busy' : ''}`}>
      {attachments.length ? (
        <div className="composer-attachments">
          {attachments.map((attachment) => (
            <span key={attachment.id} className="composer-attachment">
              <FileIcon size={13} />
              <span>{attachment.name}</span>
              <small>{formatBytes(attachment.size)}</small>
              <button
                type="button"
                aria-label={`Remove ${attachment.name}`}
                onClick={() => setAttachments((current) => current.filter((item) => item.id !== attachment.id))}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {recording ? (
        <div className="voice-status">
          <span className="voice-bars"><i /><i /><i /><i /></span>
          Listening… <button type="button" onClick={() => stopRecording(true)}>Insert demo text</button>
        </div>
      ) : null}

      <div className="composer-row">
        <div className="composer-left" ref={plusRef}>
          <button
            type="button"
            className={`composer-icon ${plusOpen ? 'is-active' : ''}`.trim()}
            aria-label="Add content"
            aria-expanded={plusOpen}
            data-tooltip="Add content"
            onClick={() => setPlusOpen((current) => !current)}
          >
            {plusOpen ? <X size={18} /> : <Plus size={19} />}
          </button>
          <button
            type="button"
            className="composer-icon"
            aria-label="Attach a file"
            data-tooltip="Attach a file"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={17} />
          </button>
          {plusOpen ? (
            <div className="plus-popup" role="menu">
              <span className="plus-popup-title">Add to this chat</span>
              {plusItems.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPlusOpen(false)
                    onOpenUpload(item.kind)
                  }}
                >
                  <span className="plus-popup-icon"><item.icon size={16} /></span>
                  <span className="plus-popup-copy"><strong>{item.label}</strong><small>{item.hint}</small></span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <textarea
          ref={textareaRef}
          className="composer-textarea"
          value={value}
          rows={1}
          placeholder="Message Nyra..."
          aria-label="Message Nyra"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="composer-right">
          <button
            type="button"
            className={`composer-icon ${recording ? 'is-recording' : ''}`.trim()}
            aria-label={recording ? 'Stop voice input' : 'Voice input'}
            data-tooltip={recording ? 'Stop voice input' : 'Voice input (demo)'}
            onClick={() => {
              if (recording) {
                stopRecording(true)
              } else {
                setRecording(true)
                voiceTimer.current = window.setTimeout(() => stopRecording(true), 5000)
              }
            }}
          >
            {recording ? <Square size={15} fill="currentColor" /> : <Mic size={17} />}
          </button>
          <button
            type="button"
            className="send-btn"
            aria-label="Send message"
            data-tooltip={enterToSend ? 'Send message · Enter' : 'Send message · Ctrl/⌘ + Enter'}
            disabled={!canSend}
            onClick={send}
          >
            {busy ? <Loader2 size={18} className="spin" /> : <ArrowUp size={18} />}
          </button>
        </div>
      </div>

      <input ref={fileInputRef} type="file" multiple hidden onChange={handleFiles} />
    </div>
  )
}
