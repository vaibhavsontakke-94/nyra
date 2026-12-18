interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
}

export function Logo({ size = 'md', showWordmark = true }: LogoProps) {
  return (
    <span className={`logo logo-${size}`}>
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" className="logo-mark-bg" />
        <path d="M10.5 22V10l11 12V10" className="logo-mark-line" />
      </svg>
      {showWordmark ? <span className="logo-wordmark">Nyra <span>AI</span></span> : null}
    </span>
  )
}
