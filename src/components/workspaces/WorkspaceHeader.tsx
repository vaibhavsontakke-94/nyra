import type { ReactNode, RefObject } from 'react'
import { Search, Upload } from 'lucide-react'
import { Button } from '../ui/Button'

interface WorkspaceHeaderProps {
  title: string
  subtitle: string
  search: string
  onSearch: (value: string) => void
  onUpload: () => void
  uploadLabel: string
  actions?: ReactNode
  searchRef?: RefObject<HTMLInputElement | null>
}

export function WorkspaceHeader({
  title,
  subtitle,
  search,
  onSearch,
  onUpload,
  uploadLabel,
  actions,
  searchRef,
}: WorkspaceHeaderProps) {
  return (
    <div className="page-head workspace-head">
      <div>
        <span className="eyebrow">Workspace</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="workspace-head-actions">
        <label className="search-field">
          <Search size={16} />
          <input
            ref={searchRef}
            value={search}
            placeholder={`Search ${title.toLowerCase()}…`}
            aria-label={`Search ${title}`}
            onChange={(event) => onSearch(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>
        <Button variant="primary" onClick={onUpload}><Upload size={15} /> {uploadLabel}</Button>
        {actions}
      </div>
    </div>
  )
}
