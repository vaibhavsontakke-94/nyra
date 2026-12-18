import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  Download,
  Eye,
  FileText,
  LayoutGrid,
  LayoutList,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import type { DocumentItem, ItemStatus, UploadIntent } from '../../types'
import { downloadText, downloadUrl, extensionOf, formatBytes, relativeDate, uid } from '../../utils'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Dropdown } from '../ui/Dropdown'
import { IconButton } from '../ui/IconButton'
import { Modal } from '../ui/Modal'
import { SegmentedControl } from '../ui/SegmentedControl'
import { StatusBadge } from '../ui/StatusBadge'
import { EmptyWorkspace } from './EmptyWorkspace'
import { FileTypeIcon } from './FileTypeIcon'
import { UploadDropzone } from './UploadDropzone'
import { WorkspaceHeader } from './WorkspaceHeader'

type Filter = 'all' | ItemStatus

interface DocumentsWorkspaceProps {
  documents: DocumentItem[]
  onDocumentsChange: Dispatch<SetStateAction<DocumentItem[]>>
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
  uploadIntent: UploadIntent | null
  onClearIntent: () => void
}

export function DocumentsWorkspace({
  documents,
  onDocumentsChange,
  onNotify,
  uploadIntent,
  onClearIntent,
}: DocumentsWorkspaceProps) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [renameTarget, setRenameTarget] = useState<DocumentItem | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [previewTarget, setPreviewTarget] = useState<DocumentItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (uploadIntent?.kind === 'document') {
      inputRef.current?.click()
      onClearIntent()
    }
  }, [uploadIntent, onClearIntent])

  useEffect(() => {
    const focus = () => searchRef.current?.focus()
    window.addEventListener('nyra:focus-search', focus)
    return () => window.removeEventListener('nyra:focus-search', focus)
  }, [])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return documents.filter((document) => {
      const matchesTerm = !term || document.name.toLowerCase().includes(term) || document.type.toLowerCase().includes(term)
      const matchesFilter = filter === 'all' || document.status === filter
      return matchesTerm && matchesFilter
    })
  }, [documents, filter, search])

  const addFiles = (files: File[]) => {
    if (!files.length) return
    const added: DocumentItem[] = files.map((file) => ({
      id: uid(),
      name: file.name,
      type: extensionOf(file.name),
      size: file.size,
      uploadedAt: new Date().toISOString(),
      status: 'uploading',
      preview: `Local preview for ${file.name}. This file is not uploaded to a server.`,
      url: URL.createObjectURL(file),
    }))
    onDocumentsChange((current) => [...added, ...current])
    onNotify(`${added.length} document${added.length > 1 ? 's' : ''} added`, 'success')
    window.setTimeout(() => {
      onDocumentsChange((current) =>
        current.map((document) =>
          added.some((item) => item.id === document.id)
            ? { ...document, status: extensionOf(document.name) === 'PDF' || extensionOf(document.name) === 'DOCX' ? 'processing' : 'ready' }
            : document,
        ),
      )
      window.setTimeout(() => {
        onDocumentsChange((current) =>
          current.map((document) =>
            added.some((item) => item.id === document.id) && document.status === 'processing'
              ? { ...document, status: 'ready' }
              : document,
          ),
        )
      }, 1800)
    }, 500)
  }

  const setStatus = (id: string, status: ItemStatus) => {
    onDocumentsChange((current) => current.map((document) => (document.id === id ? { ...document, status } : document)))
  }

  const handleDownload = (document: DocumentItem) => {
    if (document.url) downloadUrl(document.name, document.url)
    else downloadText(document.name, document.preview ?? `Nyra AI demo file: ${document.name}`)
    onNotify(`Download started for ${document.name}`, 'success')
  }

  const openRename = (document: DocumentItem) => {
    setRenameTarget(document)
    setRenameValue(document.name)
  }

  const saveRename = () => {
    if (!renameTarget || !renameValue.trim()) return
    onDocumentsChange((current) =>
      current.map((document) =>
        document.id === renameTarget.id
          ? { ...document, name: renameValue.trim(), type: extensionOf(renameValue.trim()) }
          : document,
      ),
    )
    onNotify('Document renamed', 'success')
    setRenameTarget(null)
  }

  const menuFor = (document: DocumentItem) => [
    { label: 'Preview', icon: <Eye size={14} />, onSelect: () => setPreviewTarget(document) },
    ...(document.status === 'failed'
      ? [{
          label: 'Retry processing',
          icon: <RefreshCw size={14} />,
          onSelect: () => {
            setStatus(document.id, 'processing')
            window.setTimeout(() => setStatus(document.id, 'ready'), 1400)
            onNotify('Processing restarted')
          },
        }]
      : []),
    { label: 'Rename', icon: <Pencil size={14} />, onSelect: () => openRename(document) },
    { label: 'Download', icon: <Download size={14} />, onSelect: () => handleDownload(document) },
    { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onSelect: () => setDeleteTarget(document) },
  ]

  return (
    <div className="workspace-view">
      <WorkspaceHeader
        title="Documents"
        subtitle="Source material and references, ready for your conversations."
        search={search}
        onSearch={setSearch}
        onUpload={() => inputRef.current?.click()}
        uploadLabel="Upload document"
        searchRef={searchRef}
        actions={
          <div className="view-toggle">
            <IconButton label="List view" tooltip="List view" active={viewMode === 'list'} onClick={() => setViewMode('list')}><LayoutList size={17} /></IconButton>
            <IconButton label="Grid view" tooltip="Grid view" active={viewMode === 'grid'} onClick={() => setViewMode('grid')}><LayoutGrid size={17} /></IconButton>
          </div>
        }
      />

      <UploadDropzone
        inputRef={inputRef}
        title="Drop documents here"
        description="PDF, DOCX, and TXT · handled locally in your browser"
        onFiles={addFiles}
        compact
      />

      <div className="workspace-toolbar">
        <SegmentedControl
          label="Filter documents"
          value={filter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'ready', label: 'Ready' },
            { value: 'processing', label: 'Processing' },
            { value: 'failed', label: 'Failed' },
          ]}
          onChange={(value) => setFilter(value as Filter)}
        />
        <span className="result-count">{visible.length} item{visible.length === 1 ? '' : 's'}</span>
      </div>

      {visible.length === 0 ? (
        <EmptyWorkspace
          icon={<FileText size={26} />}
          title="No documents found"
          description="Try a different search or add a document to this local workspace."
          actionLabel="Upload document"
          onAction={() => inputRef.current?.click()}
          compact
        />
      ) : viewMode === 'list' ? (
        <div className="data-table documents-table" role="table" aria-label="Documents">
          <div className="data-table-head" role="row">
            <span>Name</span><span>Type</span><span>Uploaded</span><span>Size</span><span>Status</span><span />
          </div>
          {visible.map((document) => (
            <div className="data-row" role="row" key={document.id}>
              <button type="button" className="cell-primary" onClick={() => setPreviewTarget(document)}>
                <FileTypeIcon type={document.type} />
                <span>{document.name}</span>
              </button>
              <span className="cell-muted">{document.type}</span>
              <span className="cell-muted">{relativeDate(document.uploadedAt)}</span>
              <span className="cell-muted">{formatBytes(document.size)}</span>
              <span><StatusBadge status={document.status} /></span>
              <Dropdown label={`Options for ${document.name}`} trigger={<span className="row-menu">•••</span>} items={menuFor(document)} />
            </div>
          ))}
        </div>
      ) : (
        <div className="asset-grid document-grid">
          {visible.map((document) => (
            <div className="asset-card" key={document.id}>
              <button type="button" className="asset-card-main" onClick={() => setPreviewTarget(document)}>
                <span className="asset-card-icon"><FileTypeIcon type={document.type} size={22} /></span>
                <strong>{document.name}</strong>
                <span className="asset-card-meta">{document.type} · {formatBytes(document.size)}</span>
                <StatusBadge status={document.status} />
              </button>
              <Dropdown label={`Options for ${document.name}`} trigger={<span className="row-menu">•••</span>} items={menuFor(document)} />
            </div>
          ))}
        </div>
      )}

      <Modal
        open={previewTarget !== null}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.name ?? 'Document preview'}
        description={`${previewTarget?.type ?? ''} · ${formatBytes(previewTarget?.size ?? 0)}`}
        footer={
          previewTarget ? (
            <>
              <Button variant="ghost" onClick={() => setPreviewTarget(null)}>Close</Button>
              <Button variant="primary" onClick={() => handleDownload(previewTarget)}><Download size={15} /> Download</Button>
            </>
          ) : null
        }
      >
        <div className="preview-panel">
          <StatusBadge status={previewTarget?.status ?? 'ready'} />
          <p>{previewTarget?.preview ?? 'No preview is available for this local demo file.'}</p>
          {previewTarget?.status === 'processing' ? <div className="skeleton-lines"><i /><i /><i /></div> : null}
        </div>
      </Modal>

      <Modal
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title="Rename document"
        size="sm"
        footer={<><Button variant="ghost" onClick={() => setRenameTarget(null)}>Cancel</Button><Button variant="primary" onClick={saveRename}>Save</Button></>}
      >
        <label className="form-field"><span>File name</span><input value={renameValue} onChange={(event) => setRenameValue(event.target.value)} autoFocus /></label>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete document?"
        message={`“${deleteTarget?.name ?? ''}” will be removed from this local workspace.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget?.url) URL.revokeObjectURL(deleteTarget.url)
          onDocumentsChange((current) => current.filter((document) => document.id !== deleteTarget?.id))
          setDeleteTarget(null)
          onNotify('Document deleted', 'success')
        }}
      />
    </div>
  )
}
