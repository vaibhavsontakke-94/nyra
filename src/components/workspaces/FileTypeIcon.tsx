import {
  File,
  FileArchive,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
} from 'lucide-react'

interface FileTypeIconProps {
  type: string
  kind?: 'file' | 'folder'
  size?: number
}

export function FileTypeIcon({ type, kind = 'file', size = 18 }: FileTypeIconProps) {
  if (kind === 'folder') return <Folder size={size} className="file-icon folder" />
  const value = type.toUpperCase()
  if (['PDF', 'DOC', 'DOCX', 'TXT', 'MD'].includes(value)) return <FileText size={size} className="file-icon document" />
  if (['PNG', 'JPG', 'JPEG', 'SVG', 'WEBP', 'GIF'].includes(value)) return <FileImage size={size} className="file-icon image" />
  if (['CSV', 'XLS', 'XLSX'].includes(value)) return <FileSpreadsheet size={size} className="file-icon sheet" />
  if (['ZIP', 'RAR', '7Z'].includes(value)) return <FileArchive size={size} className="file-icon archive" />
  if (['JS', 'TS', 'TSX', 'JSON', 'HTML', 'CSS'].includes(value)) return <FileCode2 size={size} className="file-icon code" />
  return <File size={size} className="file-icon generic" />
}
