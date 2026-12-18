export type ThemeMode = 'dark' | 'light' | 'system'
export type ResolvedTheme = 'dark' | 'light'
export type ViewKey = 'chat' | 'documents' | 'files' | 'images' | 'settings'
export type UploadKind = 'document' | 'file' | 'image' | 'folder'
export type ItemStatus = 'ready' | 'processing' | 'failed' | 'uploading'

export interface AppSettings {
  density: 'comfortable' | 'compact'
  sidebarExpanded: boolean
  animations: boolean
  fontSize: 'small' | 'medium' | 'large'
  language: string
  chatLayout: 'standard' | 'wide'
  enterToSend: boolean
  showTimestamps: boolean
  responseWidth: 'standard' | 'wide'
  showCitations: boolean
}

export interface ChatAttachment {
  id: string
  name: string
  size: number
  type: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  attachments?: ChatAttachment[]
  feedback?: 'up' | 'down' | null
  pinned?: boolean
  pending?: boolean
}

export interface Conversation {
  id: string
  title: string
  updatedAt: string
  messages: ChatMessage[]
}

export interface DocumentItem {
  id: string
  name: string
  type: string
  size: number
  uploadedAt: string
  status: ItemStatus
  preview?: string
  url?: string
}

export interface FileItem {
  id: string
  name: string
  kind: 'folder' | 'file'
  type: string
  size: number
  modifiedAt: string
  parentId: string | null
  url?: string
}

export interface ImageAsset {
  id: string
  name: string
  src: string
  size: number
  dimensions: string
  createdAt: string
}

export interface UploadIntent {
  kind: UploadKind
  nonce: string
}

export interface ToastItem {
  id: string
  message: string
  tone: 'default' | 'success' | 'error'
}

export interface MockAccount {
  name: string
  email: string
}
