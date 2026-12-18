import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  ChevronRight,
  Download,
  FolderOpen,
  FolderPlus,
  Info,
  LayoutGrid,
  LayoutList,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { FileItem, UploadIntent } from '../../types'
import { downloadText, downloadUrl, extensionOf, formatBytes, relativeDate, uid } from '../../utils'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Dropdown } from '../ui/Dropdown'
import { IconButton } from '../ui/IconButton'
import { Modal } from '../ui/Modal'
import { EmptyWorkspace } from './EmptyWorkspace'
import { FileTypeIcon } from './FileTypeIcon'
import { UploadDropzone } from './UploadDropzone'
import { WorkspaceHeader } from './WorkspaceHeader'

interface FilesWorkspaceProps {
  files: FileItem[]
  onFilesChange: Dispatch<SetStateAction<FileItem[]>>
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
  uploadIntent: UploadIntent | null
  onClearIntent: () => void
}

export function FilesWorkspace({
  files,
  onFilesChange,
  onNotify,
  uploadIntent,
  onClearIntent,
}: FilesWorkspaceProps) {
  const [currentFolder, setCurrentFolder] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [createOpen, setCreateOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [renameTarget, setRenameTarget] = useState<FileItem | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [detailsTarget, setDetailsTarget] = useState<FileItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FileItem | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const breadcrumbs = useMemo(() => {
    const path: FileItem[] = []
    let cursor = currentFolder
    while (cursor) {
      const folder = files.find((item) => item.id === cursor && item.kind === 'folder')
      if (!folder) break
      path.unshift(folder)
      cursor = folder.parentId
    }
    return path
  }, [currentFolder, files])

  useEffect(() => {
    if (!uploadIntent) return
    if (uploadIntent.kind === 'file') inputRef.current?.click()
    if (uploadIntent.kind === 'folder') setCreateOpen(true)
    onClearIntent()
  }, [uploadIntent, onClearIntent])

  useEffect(() => {
    const focus = () => searchRef.current?.focus()
    window.addEventListener('nyra:focus-search', focus)
    return () => window.removeEventListener('nyra:focus-search', focus)
  }, [])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return files
      .filter((item) => item.parentId === currentFolder)
      .filter((item) => !term || item.name.toLowerCase().includes(term) || item.type.toLowerCase().includes(term))
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1
        return b.modifiedAt.localeCompare(a.modifiedAt)
      })
  }, [currentFolder, files, search])

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return
    const added: FileItem[] = incoming.map((file) => ({
      id: uid(),
      name: file.name,
      kind: 'file',
      type: extensionOf(file.name),
      size: file.size,
      modifiedAt: new Date().toISOString(),
      parentId: currentFolder,
      url: URL.createObjectURL(file),
    }))
    onFilesChange((current) => [...current, ...added])
    onNotify(`${added.length} file${added.length > 1 ? 's' : ''} added`, 'success')
  }

  const createFolder = () => {
    if (!folderName.trim()) return
    onFilesChange((current) => [
      ...current,
      {
        id: uid(),
        name: folderName.trim(),
        kind: 'folder',
        type: 'Folder',
        size: 0,
        modifiedAt: new Date().toISOString(),
        parentId: currentFolder,
      },
    ])
    onNotify(`Folder “${folderName.trim()}” created`, 'success')
    setFolderName('')
    setCreateOpen(false)
  }

  const openRename = (item: FileItem) => {
    setRenameTarget(item)
    setRenameValue(item.name)
  }

  const saveRename = () => {
    if (!renameTarget || !renameValue.trim()) return
    onFilesChange((current) =>
      current.map((item) =>
        item.id === renameTarget.id
          ? { ...item, name: renameValue.trim(), type: item.kind === 'folder' ? 'Folder' : extensionOf(renameValue.trim()) }
          : item,
      ),
    )
    onNotify('Item renamed', 'success')
    setRenameTarget(null)
  }

  const handleDownload = (item: FileItem) => {
    if (item.url) downloadUrl(item.name, item.url)
    else downloadText(item.name, `Nyra AI demo file: ${item.name}`)
    onNotify(`Download started for ${item.name}`, 'success')
  }

  const menuFor = (item: FileItem) => [
    ...(item.kind === 'folder'
      ? [{ label: 'Open folder', icon: <FolderOpen size={14} />, onSelect: () => setCurrentFolder(item.id) }]
      : [{ label: 'Details', icon: <Info size={14} />, onSelect: () => setDetailsTarget(item) }]),
    ...(item.kind === 'file'
      ? [{ label: 'Download', icon: <Download size={14} />, onSelect: () => handleDownload(item) }]
      : []),
    { label: 'Rename', icon: <Pencil size={14} />, onSelect: () => openRename(item) },
    { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onSelect: () => setDeleteTarget(item) },
  ]

  const deleteItem = () => {
    if (!deleteTarget) return
    const ids = new Set<string>([deleteTarget.id])
    let changed = true
    while (changed) {
      changed = false
      files.forEach((item) => {
        if (item.parentId && ids.has(item.parentId) && !ids.has(item.id)) {
          ids.add(item.id)
          changed = true
        }
      })
    }
    files.filter((item) => ids.has(item.id)).forEach((item) => item.url && URL.revokeObjectURL(item.url))
    onFilesChange((current) => current.filter((item) => !ids.has(item.id)))
    if (deleteTarget.id === currentFolder) setCurrentFolder(deleteTarget.parentId)
    onNotify(`${ids.size > 1 ? `${ids.size} items` : 'Item'} deleted`, 'success')
    setDeleteTarget(null)
  }

  return (
    <div className="workspace-view">
      <WorkspaceHeader
        title="Files"
        subtitle="A simple, organized space for all your working assets."
        search={search}
        onSearch={setSearch}
        onUpload={() => inputRef.current?.click()}
        uploadLabel="Upload file"
        searchRef={searchRef}
        actions={
          <div className="view-toggle">
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}><FolderPlus size={15} /> New folder</Button>
            <IconButton label="List view" tooltip="List view" active={viewMode === 'list'} onClick={() => setViewMode('list')}><LayoutList size={17} /></IconButton>
            <IconButton label="Grid view" tooltip="Grid view" active={viewMode === 'grid'} onClick={() => setViewMode('grid')}><LayoutGrid size={17} /></IconButton>
          </div>
        }
      />

      <div className="breadcrumb" aria-label="Folder location">
        <button type="button" onClick={() => setCurrentFolder(null)} className={currentFolder === null ? 'is-current' : ''}>All files</button>
        {breadcrumbs.map((folder) => (
          <span key={folder.id} className="breadcrumb-part">
            <ChevronRight size={14} />
            <button type="button" onClick={() => setCurrentFolder(folder.id)} className={currentFolder === folder.id ? 'is-current' : ''}>{folder.name}</button>
          </span>
        ))}
      </div>

      <UploadDropzone
        inputRef={inputRef}
        title="Drop files here"
        description="Files stay in this browser session"
        onFiles={addFiles}
        compact
      />

      <div className="workspace-toolbar">
        <span className="result-count">{visible.length} item{visible.length === 1 ? '' : 's'} in this folder</span>
      </div>

      {visible.length === 0 ? (
        <EmptyWorkspace
          icon={<FolderOpen size={26} />}
          title="This folder is empty"
          description="Upload a file or create a folder to get started."
          actionLabel="Create folder"
          onAction={() => setCreateOpen(true)}
          compact
        />
      ) : viewMode === 'list' ? (
        <div className="data-table files-table" role="table" aria-label="Files">
          <div className="data-table-head" role="row">
            <span>Name</span><span>Type</span><span>Modified</span><span>Size</span><span />
          </div>
          {visible.map((item) => (
            <div className="data-row" role="row" key={item.id}>
              <button
                type="button"
                className="cell-primary"
                onClick={() => (item.kind === 'folder' ? setCurrentFolder(item.id) : setDetailsTarget(item))}
              >
                <FileTypeIcon type={item.type} kind={item.kind} />
                <span>{item.name}</span>
              </button>
              <span className="cell-muted">{item.type}</span>
              <span className="cell-muted">{relativeDate(item.modifiedAt)}</span>
              <span className="cell-muted">{item.kind === 'folder' ? '—' : formatBytes(item.size)}</span>
              <Dropdown label={`Options for ${item.name}`} trigger={<span className="row-menu">•••</span>} items={menuFor(item)} />
            </div>
          ))}
        </div>
      ) : (
        <div className="asset-grid file-grid">
          {visible.map((item) => (
            <div className="asset-card" key={item.id}>
              <button
                type="button"
                className="asset-card-main"
                onClick={() => (item.kind === 'folder' ? setCurrentFolder(item.id) : setDetailsTarget(item))}
              >
                <span className="asset-card-icon"><FileTypeIcon type={item.type} kind={item.kind} size={22} /></span>
                <strong>{item.name}</strong>
                <span className="asset-card-meta">{item.kind === 'folder' ? 'Folder' : `${item.type} · ${formatBytes(item.size)}`}</span>
                <span className="asset-card-date">{relativeDate(item.modifiedAt)}</span>
              </button>
              <Dropdown label={`Options for ${item.name}`} trigger={<span className="row-menu">•••</span>} items={menuFor(item)} />
            </div>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create folder"
        description={breadcrumbs.length ? `Inside ${breadcrumbs[breadcrumbs.length - 1].name}` : 'Inside All files'}
        size="sm"
        footer={<><Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="primary" onClick={createFolder}>Create</Button></>}
      >
        <label className="form-field"><span>Folder name</span><input value={folderName} placeholder="e.g. Project notes" autoFocus onChange={(event) => setFolderName(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && createFolder()} /></label>
      </Modal>

      <Modal
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title="Rename item"
        size="sm"
        footer={<><Button variant="ghost" onClick={() => setRenameTarget(null)}>Cancel</Button><Button variant="primary" onClick={saveRename}>Save</Button></>}
      >
        <label className="form-field"><span>Name</span><input value={renameValue} autoFocus onChange={(event) => setRenameValue(event.target.value)} /></label>
      </Modal>

      <Modal
        open={detailsTarget !== null}
        onClose={() => setDetailsTarget(null)}
        title={detailsTarget?.name ?? 'File details'}
        description="Local file details"
        size="sm"
        footer={detailsTarget ? <Button variant="primary" onClick={() => handleDownload(detailsTarget)}><Download size={15} /> Download</Button> : null}
      >
        <div className="info-grid">
          <div><span>Type</span><strong>{detailsTarget?.type}</strong></div>
          <div><span>Size</span><strong>{formatBytes(detailsTarget?.size ?? 0)}</strong></div>
          <div><span>Modified</span><strong>{relativeDate(detailsTarget?.modifiedAt ?? '')}</strong></div>
          <div><span>Location</span><strong>{breadcrumbs.length ? breadcrumbs[breadcrumbs.length - 1].name : 'All files'}</strong></div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete item?"
        message={deleteTarget?.kind === 'folder' ? `“${deleteTarget.name}” and everything inside it will be removed.` : `“${deleteTarget?.name ?? ''}” will be removed from this local workspace.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deleteItem}
      />
    </div>
  )
}
