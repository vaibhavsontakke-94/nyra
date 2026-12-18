import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Download, Image as ImageIcon, Info, Trash2 } from 'lucide-react'
import type { ImageAsset, UploadIntent } from '../../types'
import { downloadUrl, formatBytes, relativeDate, uid } from '../../utils'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Dropdown } from '../ui/Dropdown'
import { Modal } from '../ui/Modal'
import { EmptyWorkspace } from './EmptyWorkspace'
import { UploadDropzone } from './UploadDropzone'
import { WorkspaceHeader } from './WorkspaceHeader'

interface ImagesWorkspaceProps {
  images: ImageAsset[]
  onImagesChange: Dispatch<SetStateAction<ImageAsset[]>>
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
  uploadIntent: UploadIntent | null
  onClearIntent: () => void
}

export function ImagesWorkspace({
  images,
  onImagesChange,
  onNotify,
  uploadIntent,
  onClearIntent,
}: ImagesWorkspaceProps) {
  const [search, setSearch] = useState('')
  const [previewTarget, setPreviewTarget] = useState<ImageAsset | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ImageAsset | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (uploadIntent?.kind === 'image') {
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
    return images.filter((image) => !term || image.name.toLowerCase().includes(term))
  }, [images, search])

  const addFiles = (incoming: File[]) => {
    const imageFiles = incoming.filter((file) => file.type.startsWith('image/'))
    if (!imageFiles.length) {
      if (incoming.length) onNotify('Only image files can be added here', 'error')
      return
    }
    const added: ImageAsset[] = imageFiles.map((file) => ({
      id: uid(),
      name: file.name,
      src: URL.createObjectURL(file),
      size: file.size,
      dimensions: 'Reading…',
      createdAt: new Date().toISOString(),
    }))
    onImagesChange((current) => [...added, ...current])
    onNotify(`${added.length} image${added.length > 1 ? 's' : ''} added`, 'success')

    added.forEach((asset, index) => {
      const probe = new Image()
      probe.onload = () => {
        onImagesChange((current) =>
          current.map((item) =>
            item.id === asset.id ? { ...item, dimensions: `${probe.naturalWidth} × ${probe.naturalHeight}` } : item,
          ),
        )
      }
      probe.src = added[index].src
    })
  }

  const handleDownload = (image: ImageAsset) => {
    downloadUrl(image.name, image.src)
    onNotify(`Download started for ${image.name}`, 'success')
  }

  return (
    <div className="workspace-view">
      <WorkspaceHeader
        title="Images"
        subtitle="Visual references and assets in one clean gallery."
        search={search}
        onSearch={setSearch}
        onUpload={() => inputRef.current?.click()}
        uploadLabel="Upload images"
        searchRef={searchRef}
      />

      <UploadDropzone
        inputRef={inputRef}
        accept="image/*"
        title="Drop images here"
        description="PNG, JPG, SVG, and WebP · local previews only"
        onFiles={addFiles}
        compact
      />

      <div className="workspace-toolbar"><span className="result-count">{visible.length} image{visible.length === 1 ? '' : 's'}</span></div>

      {visible.length === 0 ? (
        <EmptyWorkspace
          icon={<ImageIcon size={26} />}
          title="No images here yet"
          description="Drop an image above or upload one to build your gallery."
          actionLabel="Upload images"
          onAction={() => inputRef.current?.click()}
          compact
        />
      ) : (
        <div className="image-grid">
          {visible.map((image) => (
            <div className="image-card" key={image.id}>
              <button type="button" className="image-card-preview" onClick={() => setPreviewTarget(image)} aria-label={`Preview ${image.name}`}>
                <img src={image.src} alt={image.name} loading="lazy" />
                <span className="image-overlay">Preview</span>
              </button>
              <div className="image-card-foot">
                <div className="image-card-copy">
                  <strong>{image.name}</strong>
                  <span>{image.dimensions} · {formatBytes(image.size)}</span>
                </div>
                <Dropdown
                  label={`Options for ${image.name}`}
                  trigger={<span className="row-menu">•••</span>}
                  items={[
                    { label: 'View details', icon: <Info size={14} />, onSelect: () => setPreviewTarget(image) },
                    { label: 'Download', icon: <Download size={14} />, onSelect: () => handleDownload(image) },
                    { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onSelect: () => setDeleteTarget(image) },
                  ]}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={previewTarget !== null}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.name ?? 'Image preview'}
        description={previewTarget ? `${previewTarget.dimensions} · ${formatBytes(previewTarget.size)}` : undefined}
        size="lg"
        footer={previewTarget ? <Button variant="primary" onClick={() => handleDownload(previewTarget)}><Download size={15} /> Download</Button> : null}
      >
        {previewTarget ? (
          <div className="image-preview-layout">
            <img src={previewTarget.src} alt={previewTarget.name} />
            <div className="image-preview-details">
              <div><span>Added</span><strong>{relativeDate(previewTarget.createdAt)}</strong></div>
              <div><span>Dimensions</span><strong>{previewTarget.dimensions}</strong></div>
              <div><span>Size</span><strong>{formatBytes(previewTarget.size)}</strong></div>
              <div><span>Storage</span><strong>Local preview</strong></div>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete image?"
        message={`“${deleteTarget?.name ?? ''}” will be removed from this local gallery.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) URL.revokeObjectURL(deleteTarget.src)
          onImagesChange((current) => current.filter((image) => image.id !== deleteTarget?.id))
          setDeleteTarget(null)
          onNotify('Image deleted', 'success')
        }}
      />
    </div>
  )
}
