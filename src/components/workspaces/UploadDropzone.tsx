import { useState } from 'react'
import type { DragEvent, RefObject } from 'react'
import { UploadCloud } from 'lucide-react'
import { Button } from '../ui/Button'

interface UploadDropzoneProps {
  accept?: string
  title: string
  description: string
  onFiles: (files: File[]) => void
  compact?: boolean
  inputRef?: RefObject<HTMLInputElement | null>
}

export function UploadDropzone({
  accept,
  title,
  description,
  onFiles,
  compact,
  inputRef,
}: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false)

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    onFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div
      className={`dropzone ${dragging ? 'is-dragging' : ''} ${compact ? 'is-compact' : ''}`.trim()}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
      }}
      onDrop={handleDrop}
    >
      <span className="dropzone-icon"><UploadCloud size={compact ? 20 : 24} /></span>
      <div className="dropzone-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={() => document.getElementById(compact ? 'dropzone-input-compact' : 'dropzone-input')?.click()}>
        Browse files
      </Button>
      <input
        id={compact ? 'dropzone-input-compact' : 'dropzone-input'}
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        hidden
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />
    </div>
  )
}
