import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ChatView } from './components/chat/ChatView'
import { Logo } from './components/Logo'
import { SettingsView } from './components/settings/SettingsView'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { Button } from './components/ui/Button'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { Modal } from './components/ui/Modal'
import { Toasts } from './components/ui/Toasts'
import { DocumentsWorkspace } from './components/workspaces/DocumentsWorkspace'
import { FilesWorkspace } from './components/workspaces/FilesWorkspace'
import { ImagesWorkspace } from './components/workspaces/ImagesWorkspace'
import {
  initialConversations,
  initialDocuments,
  initialFiles,
  initialImages,
  sampleResponse,
} from './data/mockData'
import { usePersistentState } from './hooks/usePersistentState'
import { useResolvedTheme } from './hooks/useResolvedTheme'
import type {
  AppSettings,
  ChatAttachment,
  Conversation,
  DocumentItem,
  FileItem,
  ImageAsset,
  MockAccount,
  ThemeMode,
  ToastItem,
  UploadIntent,
  UploadKind,
  ViewKey,
} from './types'
import { uid } from './utils'

const defaultSettings: AppSettings = {
  density: 'comfortable',
  sidebarExpanded: true,
  animations: true,
  fontSize: 'medium',
  language: 'English',
  chatLayout: 'standard',
  enterToSend: true,
  showTimestamps: true,
  responseWidth: 'standard',
  showCitations: true,
}

const viewTitles: Record<ViewKey, string> = {
  chat: 'New chat',
  documents: 'Documents',
  files: 'Files',
  images: 'Images',
  settings: 'Settings',
}

interface ConfirmState {
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
}

interface PromptState {
  title: string
  label: string
  value: string
  confirmLabel: string
  onSubmit: (value: string) => void
}

export default function App() {
  const [themeMode, setThemeMode] = usePersistentState<ThemeMode>('nyra.theme', 'dark')
  const resolvedTheme = useResolvedTheme(themeMode)
  const [settings, setSettings] = usePersistentState<AppSettings>('nyra.settings', defaultSettings)
  const [account, setAccount] = usePersistentState<MockAccount | null>('nyra.account', null)

  const [view, setView] = useState<ViewKey>('chat')
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [documents, setDocuments] = useState<DocumentItem[]>(initialDocuments)
  const [files, setFiles] = useState<FileItem[]>(initialFiles)
  const [images, setImages] = useState<ImageAsset[]>(initialImages)

  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100 || !settings.sidebarExpanded)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [uploadIntent, setUploadIntent] = useState<UploadIntent | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null)
  const [promptState, setPromptState] = useState<PromptState | null>(null)
  const [promptValue, setPromptValue] = useState('')
  const toastTimers = useRef<number[]>([])

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = uid()
    setToasts((current) => [...current, { id, message, tone }].slice(-4))
    const timer = window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3800)
    toastTimers.current.push(timer)
  }, [])

  useEffect(() => {
    return () => toastTimers.current.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) ?? null,
    [activeConversationId, conversations],
  )

  const updateConversation = useCallback((id: string, updater: (conversation: Conversation) => Conversation) => {
    setConversations((current) => current.map((conversation) => (conversation.id === id ? updater(conversation) : conversation)))
  }, [])

  const patchSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => ({ ...current, ...patch }))
    if (patch.sidebarExpanded !== undefined && window.innerWidth >= 1100) setCollapsed(!patch.sidebarExpanded)
  }, [setSettings])

  const navigate = useCallback((next: ViewKey) => {
    setView(next)
    setMobileOpen(false)
  }, [])

  const createNewChat = useCallback(() => {
    const conversation: Conversation = { id: uid(), title: 'New chat', updatedAt: new Date().toISOString(), messages: [] }
    setConversations((current) => [conversation, ...current])
    setActiveConversationId(conversation.id)
    setView('chat')
    setMobileOpen(false)
    window.dispatchEvent(new Event('nyra:focus-composer'))
  }, [])

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id)
    setView('chat')
    setMobileOpen(false)
  }, [])

  const deriveTitle = (content: string, attachments: ChatAttachment[]) => {
    if (content) return content.length > 38 ? `${content.slice(0, 38).trimEnd()}…` : content
    if (attachments.length) return attachments[0].name
    return 'New chat'
  }

  const sendMessage = useCallback((content: string, attachments: ChatAttachment[]) => {
    const conversationId = activeConversationId ?? uid()
    const userMessage = {
      id: uid(),
      role: 'user' as const,
      content,
      createdAt: new Date().toISOString(),
      attachments,
    }
    const pendingId = uid()
    const pendingMessage = {
      id: pendingId,
      role: 'assistant' as const,
      content: '',
      createdAt: new Date().toISOString(),
      pending: true,
    }

    setConversations((current) => {
      const existing = current.find((conversation) => conversation.id === conversationId)
      if (!existing) {
        return [
          {
            id: conversationId,
            title: deriveTitle(content, attachments),
            updatedAt: new Date().toISOString(),
            messages: [userMessage, pendingMessage],
          },
          ...current,
        ]
      }
      return current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              title: conversation.messages.length === 0 ? deriveTitle(content, attachments) : conversation.title,
              updatedAt: new Date().toISOString(),
              messages: [...conversation.messages, userMessage, pendingMessage],
            }
          : conversation,
      )
    })
    setActiveConversationId(conversationId)
    setView('chat')

    window.setTimeout(() => {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === pendingId ? { ...message, content: sampleResponse, pending: false } : message,
        ),
      }))
    }, 900)
  }, [activeConversationId, updateConversation])

  const regenerateMessage = useCallback((messageId: string) => {
    if (!activeConversationId) return
    updateConversation(activeConversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === messageId ? { ...message, content: '', pending: true, feedback: null } : message,
      ),
    }))
    notify('Regenerating response (demo)')
    window.setTimeout(() => {
      updateConversation(activeConversationId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === messageId
            ? { ...message, content: `${sampleResponse}\n\nI can make this more specific if you share a little more context.`, pending: false }
            : message,
        ),
      }))
    }, 1000)
  }, [activeConversationId, notify, updateConversation])

  const handleFeedback = useCallback((messageId: string, feedback: 'up' | 'down') => {
    if (!activeConversationId) return
    updateConversation(activeConversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === messageId ? { ...message, feedback: message.feedback === feedback ? null : feedback } : message,
      ),
    }))
    notify('Feedback recorded locally')
  }, [activeConversationId, notify, updateConversation])

  const togglePin = useCallback((messageId: string) => {
    if (!activeConversationId) return
    updateConversation(activeConversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === messageId ? { ...message, pinned: !message.pinned } : message,
      ),
    }))
    notify('Message pin updated')
  }, [activeConversationId, notify, updateConversation])

  const deleteMessage = useCallback((messageId: string) => {
    if (!activeConversationId) return
    updateConversation(activeConversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.filter((message) => message.id !== messageId),
    }))
    notify('Message removed')
  }, [activeConversationId, notify, updateConversation])

  const requestDeleteConversation = useCallback((id: string) => {
    const conversation = conversations.find((item) => item.id === id)
    if (!conversation) return
    setConfirmState({
      title: 'Delete conversation?',
      message: `“${conversation.title}” will be removed from your recent conversations.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => {
        setConversations((current) => current.filter((item) => item.id !== id))
        if (activeConversationId === id) setActiveConversationId(null)
        setConfirmState(null)
        notify('Conversation deleted', 'success')
      },
    })
  }, [activeConversationId, conversations, notify])

  const requestRenameConversation = useCallback((id: string) => {
    const conversation = conversations.find((item) => item.id === id)
    if (!conversation) return
    setPromptValue(conversation.title)
    setPromptState({
      title: 'Rename conversation',
      label: 'Conversation title',
      value: conversation.title,
      confirmLabel: 'Save',
      onSubmit: (value) => {
        updateConversation(id, (current) => ({ ...current, title: value }))
        setPromptState(null)
        notify('Conversation renamed', 'success')
      },
    })
  }, [conversations, notify, updateConversation])

  const duplicateConversation = useCallback((id: string) => {
    const conversation = conversations.find((item) => item.id === id)
    if (!conversation) return
    const copy: Conversation = {
      id: uid(),
      title: `${conversation.title} (copy)`,
      updatedAt: new Date().toISOString(),
      messages: conversation.messages.map((message) => ({ ...message, id: uid() })),
    }
    setConversations((current) => [copy, ...current])
    setActiveConversationId(copy.id)
    setView('chat')
    notify('Conversation duplicated', 'success')
  }, [conversations, notify])

  const openUpload = useCallback((kind: UploadKind) => {
    const target: ViewKey = kind === 'document' ? 'documents' : kind === 'image' ? 'images' : 'files'
    setUploadIntent({ kind, nonce: uid() })
    setView(target)
    setMobileOpen(false)
  }, [])

  const toggleSidebar = useCallback(() => {
    if (window.innerWidth <= 900) setMobileOpen((current) => !current)
    else setCollapsed((current) => !current)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()
      if (mod && event.shiftKey && key === 'o') {
        event.preventDefault()
        createNewChat()
      } else if (mod && key === '/') {
        event.preventDefault()
        navigate('settings')
      } else if (mod && key === 'k') {
        event.preventDefault()
        window.dispatchEvent(new Event(view === 'chat' ? 'nyra:focus-composer' : 'nyra:focus-search'))
      } else if (mod && ['1', '2', '3', '4'].includes(key)) {
        event.preventDefault()
        navigate((['chat', 'documents', 'files', 'images'] as ViewKey[])[Number(key) - 1])
      } else if (event.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [createNewChat, navigate, view])

  const pageTitle = view === 'chat' ? activeConversation?.title ?? viewTitles.chat : viewTitles[view]

  const shellStyle = {
    '--font-scale': settings.fontSize === 'small' ? '0.94' : settings.fontSize === 'large' ? '1.08' : '1',
    '--motion-scale': settings.animations ? '1' : '0.01',
  } as CSSProperties

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-is-collapsed' : ''}`} style={shellStyle}>
      <Sidebar
        view={view}
        conversations={conversations}
        activeConversationId={activeConversationId}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onNavigate={navigate}
        onNewChat={createNewChat}
        onSelectConversation={selectConversation}
        onToggleCollapse={toggleSidebar}
        onCloseMobile={() => setMobileOpen(false)}
        onRenameConversation={requestRenameConversation}
        onDuplicateConversation={duplicateConversation}
        onDeleteConversation={requestDeleteConversation}
      />

      <main className="main-area">
        <TopBar
          view={view}
          title={pageTitle}
          hasConversation={Boolean(activeConversation)}
          resolvedTheme={resolvedTheme}
          onToggleSidebar={toggleSidebar}
          onNewChat={createNewChat}
          onRename={() => activeConversationId && requestRenameConversation(activeConversationId)}
          onDuplicate={() => activeConversationId && duplicateConversation(activeConversationId)}
          onDelete={() => activeConversationId && requestDeleteConversation(activeConversationId)}
          onThemeToggle={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
          onNotify={notify}
        />

        <div className="content-area">
          {view === 'chat' ? (
            <ChatView
              conversation={activeConversation}
              settings={settings}
              onSend={sendMessage}
              onRegenerate={regenerateMessage}
              onFeedback={handleFeedback}
              onPin={togglePin}
              onDeleteMessage={deleteMessage}
              onOpenUpload={openUpload}
              onNotify={notify}
            />
          ) : null}
          {view === 'documents' ? (
            <DocumentsWorkspace
              documents={documents}
              onDocumentsChange={setDocuments}
              onNotify={notify}
              uploadIntent={uploadIntent}
              onClearIntent={() => setUploadIntent(null)}
            />
          ) : null}
          {view === 'files' ? (
            <FilesWorkspace
              files={files}
              onFilesChange={setFiles}
              onNotify={notify}
              uploadIntent={uploadIntent}
              onClearIntent={() => setUploadIntent(null)}
            />
          ) : null}
          {view === 'images' ? (
            <ImagesWorkspace
              images={images}
              onImagesChange={setImages}
              onNotify={notify}
              uploadIntent={uploadIntent}
              onClearIntent={() => setUploadIntent(null)}
            />
          ) : null}
          {view === 'settings' ? (
            <SettingsView
              settings={settings}
              onPatch={patchSettings}
              themeMode={themeMode}
              resolvedTheme={resolvedTheme}
              onThemeMode={setThemeMode}
              account={account}
              onAccountChange={(next) => {
                setAccount(next)
                notify(next ? 'Demo account updated' : 'Signed out')
              }}
              onNotify={notify}
            />
          ) : null}
        </div>
      </main>

      <Toasts items={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />

      <Modal
        open={promptState !== null}
        onClose={() => setPromptState(null)}
        title={promptState?.title ?? ''}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPromptState(null)}>Cancel</Button>
            <Button variant="primary" onClick={() => promptState?.onSubmit(promptValue.trim() || promptState.value)}>{promptState?.confirmLabel ?? 'Save'}</Button>
          </>
        }
      >
        <label className="form-field">
          <span>{promptState?.label}</span>
          <input
            value={promptValue}
            autoFocus
            onChange={(event) => setPromptValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && promptState) promptState.onSubmit(promptValue.trim() || promptState.value)
            }}
          />
        </label>
        <div className="prompt-brand"><Logo size="sm" showWordmark={false} /> Nyra AI</div>
      </Modal>
    </div>
  )
}
