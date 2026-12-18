import { useState } from 'react'
import {
  Check,
  CircleHelp,
  Copy,
  Info,
  Keyboard,
  LayoutPanelTop,
  LogIn,
  LogOut,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  PanelLeft,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  UserPlus,
  UserRound,
} from 'lucide-react'
import type { AppSettings, MockAccount, ResolvedTheme, ThemeMode } from '../../types'
import { copyText } from '../../utils'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { SegmentedControl } from '../ui/SegmentedControl'
import { Toggle } from '../ui/Toggle'

type SectionId = 'account' | 'appearance' | 'website' | 'chat' | 'about'

interface SettingsViewProps {
  settings: AppSettings
  onPatch: (patch: Partial<AppSettings>) => void
  themeMode: ThemeMode
  resolvedTheme: ResolvedTheme
  onThemeMode: (mode: ThemeMode) => void
  account: MockAccount | null
  onAccountChange: (account: MockAccount | null) => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
}

const sections: { id: SectionId; label: string; icon: typeof UserRound; description: string }[] = [
  { id: 'account', label: 'Account', icon: UserRound, description: 'Profile and session' },
  { id: 'appearance', label: 'Appearance', icon: Palette, description: 'Theme and preview' },
  { id: 'website', label: 'Website', icon: SlidersHorizontal, description: 'Interface preferences' },
  { id: 'chat', label: 'Chat', icon: MessageSquare, description: 'Conversation behavior' },
  { id: 'about', label: 'About', icon: Info, description: 'Version and help' },
]

function ThemePreview({ theme }: { theme: ThemeMode }) {
  const previewTheme: ResolvedTheme = theme === 'light' ? 'light' : 'dark'
  return (
    <div className={`theme-preview preview-${theme}`} data-theme={previewTheme} aria-hidden="true">
      <div className="preview-sidebar">
        <span className="preview-logo" />
        <span className="preview-line" />
        <span className="preview-line short" />
        <span className="preview-line" />
      </div>
      <div className="preview-main">
        <span className="preview-top" />
        <span className="preview-bubble" />
        <span className="preview-bubble short" />
      </div>
    </div>
  )
}

export function SettingsView({
  settings,
  onPatch,
  themeMode,
  resolvedTheme,
  onThemeMode,
  account,
  onAccountChange,
  onNotify,
}: SettingsViewProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('appearance')
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null)
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [info, setInfo] = useState<{ title: string; body: string } | null>(null)

  const submitAuth = () => {
    if (!authEmail.trim()) {
      onNotify('Enter an email address to continue', 'error')
      return
    }
    const name = authMode === 'signup' && authName.trim() ? authName.trim() : authEmail.split('@')[0]
    onAccountChange({ name, email: authEmail.trim() })
    setAuthMode(null)
    setAuthName('')
    setAuthEmail('')
    onNotify(authMode === 'signup' ? 'Demo account created in this browser' : 'Signed in to the demo account', 'success')
  }

  const themeOptions: { value: ThemeMode; label: string; description: string; icon: typeof Moon }[] = [
    { value: 'dark', label: 'Dark', description: 'Default', icon: Moon },
    { value: 'light', label: 'Light', description: 'Bright and clear', icon: Sun },
    { value: 'system', label: 'System', description: 'Follow device', icon: Monitor },
  ]

  return (
    <div className="settings-view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Workspace</span>
          <h1>Settings</h1>
          <p>Shape Nyra AI around the way you work.</p>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`settings-nav-item ${activeSection === section.id ? 'is-active' : ''}`.trim()}
              onClick={() => setActiveSection(section.id)}
            >
              <section.icon size={17} />
              <span>{section.label}</span>
              {activeSection === section.id ? <Check size={14} className="settings-nav-check" /> : null}
            </button>
          ))}
        </nav>

        <div className="settings-content" key={activeSection}>
          {activeSection === 'account' ? (
            <>
              <section className="settings-card">
                <div className="settings-card-head">
                  <h2>Account</h2>
                  <p>This frontend keeps account state in your browser only.</p>
                </div>
                {account ? (
                  <div className="account-profile">
                    <div className="avatar">{account.name.slice(0, 2).toUpperCase()}</div>
                    <div className="account-copy">
                      <strong>{account.name}</strong>
                      <span>{account.email}</span>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        onAccountChange(null)
                        onNotify('Signed out of the demo account')
                      }}
                    >
                      <LogOut size={15} /> Logout
                    </Button>
                  </div>
                ) : (
                  <div className="account-guest">
                    <div className="avatar avatar-guest"><UserRound size={20} /></div>
                    <div className="account-copy">
                      <strong>Guest workspace</strong>
                      <span>You are browsing locally. No account is connected.</span>
                    </div>
                    <div className="account-actions">
                      <Button variant="ghost" onClick={() => setAuthMode('login')}><LogIn size={15} /> Login</Button>
                      <Button variant="primary" onClick={() => setAuthMode('signup')}><UserPlus size={15} /> Sign up</Button>
                    </div>
                  </div>
                )}
              </section>

              <section className="settings-card">
                <div className="settings-card-head">
                  <h2>Account information</h2>
                  <p>Read-only details for this demo workspace.</p>
                </div>
                <div className="info-grid">
                  <div><span>Workspace ID</span><strong>nyr-local-001</strong></div>
                  <div><span>Plan</span><strong>Frontend preview</strong></div>
                  <div><span>Storage</span><strong>Stored in this browser</strong></div>
                  <div><span>Session</span><strong>{account ? 'Demo account' : 'Guest'}</strong></div>
                </div>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={async () => {
                    const ok = await copyText('nyr-local-001')
                    onNotify(ok ? 'Workspace ID copied' : 'Could not copy workspace ID', ok ? 'success' : 'error')
                  }}
                >
                  <Copy size={14} /> Copy workspace ID
                </Button>
              </section>
            </>
          ) : null}

          {activeSection === 'appearance' ? (
            <>
              <section className="settings-card">
                <div className="settings-card-head">
                  <h2>Theme</h2>
                  <p>Choose how Nyra AI looks. Dark is the default.</p>
                </div>
                <div className="theme-grid">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`theme-card ${themeMode === option.value ? 'is-active' : ''}`.trim()}
                      onClick={() => onThemeMode(option.value)}
                    >
                      <ThemePreview theme={option.value} />
                      <span className="theme-card-meta">
                        <span className="theme-card-title"><option.icon size={15} /> {option.label}</span>
                        <span className="theme-card-description">{option.description}</span>
                      </span>
                      {themeMode === option.value ? <span className="theme-check"><Check size={13} /></span> : null}
                    </button>
                  ))}
                </div>
              </section>

              <section className="settings-card">
                <div className="settings-card-head">
                  <h2>Theme preview</h2>
                  <p>Current resolution: <strong>{resolvedTheme === 'dark' ? 'Dark' : 'Light'}</strong></p>
                </div>
                <div className="preview-note">
                  <Sparkles size={16} />
                  Every surface, border, and text color adapts with the theme — not only the background.
                </div>
              </section>
            </>
          ) : null}

          {activeSection === 'website' ? (
            <>
              <section className="settings-card">
                <div className="settings-card-head"><h2>Interface preferences</h2><p>General layout and typography.</p></div>
                <div className="setting-block">
                  <div className="setting-label"><Type size={16} /><div><strong>Font size</strong><span>Applied across the interface.</span></div></div>
                  <SegmentedControl
                    label="Font size"
                    value={settings.fontSize}
                    options={[
                      { value: 'small', label: 'Small' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'large', label: 'Large' },
                    ]}
                    onChange={(fontSize) => onPatch({ fontSize })}
                  />
                </div>
                <div className="setting-block">
                  <div className="setting-label"><LayoutPanelTop size={16} /><div><strong>Chat layout</strong><span>Set the reading width.</span></div></div>
                  <SegmentedControl
                    label="Chat layout"
                    value={settings.chatLayout}
                    options={[
                      { value: 'standard', label: 'Standard' },
                      { value: 'wide', label: 'Wide' },
                    ]}
                    onChange={(chatLayout) => onPatch({ chatLayout })}
                  />
                </div>
                <label className="setting-block select-block">
                  <span className="setting-label"><CircleHelp size={16} /><span><strong>Language</strong><span>Interface language UI.</span></span></span>
                  <select value={settings.language} onChange={(event) => onPatch({ language: event.target.value })}>
                    <option>English</option>
                    <option>Español</option>
                    <option>Français</option>
                    <option>Deutsch</option>
                    <option>日本語</option>
                  </select>
                </label>
              </section>

              <section className="settings-card">
                <div className="settings-card-head"><h2>Sidebar preferences</h2><p>Control the navigation panel.</p></div>
                <Toggle
                  label="Expand sidebar by default"
                  description="Start sessions with the full sidebar on desktop."
                  checked={settings.sidebarExpanded}
                  onChange={(sidebarExpanded) => onPatch({ sidebarExpanded })}
                />
                <Toggle
                  label="Comfortable density"
                  description="Use more space in navigation and message lists."
                  checked={settings.density === 'comfortable'}
                  onChange={(checked) => onPatch({ density: checked ? 'comfortable' : 'compact' })}
                />
              </section>

              <section className="settings-card">
                <div className="settings-card-head"><h2>Animations</h2><p>Subtle motion for comfortable use.</p></div>
                <Toggle
                  label="Interface animations"
                  description="Fade, slide, and press feedback. Reduced motion always wins."
                  checked={settings.animations}
                  onChange={(animations) => onPatch({ animations })}
                />
              </section>
            </>
          ) : null}

          {activeSection === 'chat' ? (
            <>
              <section className="settings-card">
                <div className="settings-card-head"><h2>Enter key behavior</h2><p>Choose how messages are sent.</p></div>
                <SegmentedControl
                  label="Enter key behavior"
                  value={settings.enterToSend ? 'enter' : 'modifier'}
                  options={[
                    { value: 'enter', label: 'Enter to send', icon: <Keyboard size={14} /> },
                    { value: 'modifier', label: 'Ctrl/⌘ + Enter', icon: <Keyboard size={14} /> },
                  ]}
                  onChange={(value) => onPatch({ enterToSend: value === 'enter' })}
                />
              </section>

              <section className="settings-card">
                <div className="settings-card-head"><h2>Message display</h2><p>Spacing and metadata in conversations.</p></div>
                <Toggle
                  label="Show timestamps"
                  description="Display a time beside each message."
                  checked={settings.showTimestamps}
                  onChange={(showTimestamps) => onPatch({ showTimestamps })}
                />
                <Toggle
                  label="Compact messages"
                  description="Reduce vertical spacing between messages."
                  checked={settings.density === 'compact'}
                  onChange={(checked) => onPatch({ density: checked ? 'compact' : 'comfortable' })}
                />
              </section>

              <section className="settings-card">
                <div className="settings-card-head"><h2>Chat appearance</h2><p>How responses are presented.</p></div>
                <div className="setting-block">
                  <div className="setting-label"><PanelLeft size={16} /><div><strong>Response width</strong><span>Line length for assistant replies.</span></div></div>
                  <SegmentedControl
                    label="Response width"
                    value={settings.responseWidth}
                    options={[
                      { value: 'standard', label: 'Standard' },
                      { value: 'wide', label: 'Wide' },
                    ]}
                    onChange={(responseWidth) => onPatch({ responseWidth })}
                  />
                </div>
                <Toggle
                  label="Show source citations"
                  description="Display numbered citation markers in responses."
                  checked={settings.showCitations}
                  onChange={(showCitations) => onPatch({ showCitations })}
                />
              </section>
            </>
          ) : null}

          {activeSection === 'about' ? (
            <>
              <section className="settings-card about-card">
                <div className="about-hero">
                  <div className="about-logo"><Sparkles size={24} /></div>
                  <div><h2>Nyra AI</h2><p>A calm, focused workspace for thinking with AI.</p></div>
                </div>
                <div className="info-grid">
                  <div><span>Version</span><strong>1.0.0</strong></div>
                  <div><span>Build</span><strong>Frontend preview</strong></div>
                  <div><span>Interface</span><strong>React + TypeScript</strong></div>
                  <div><span>Data</span><strong>Local UI only</strong></div>
                </div>
                <div className="about-actions">
                  <Button variant="subtle" onClick={() => setInfo({ title: 'Privacy', body: 'This frontend preview stores theme, settings, and demo account details in your browser. Files and messages shown here remain in this session and are never uploaded to a server.' })}>
                    <ShieldCheck size={15} /> Privacy
                  </Button>
                  <Button variant="subtle" onClick={() => setInfo({ title: 'Help', body: 'Use the sidebar to switch between chat and workspaces. Press Ctrl/⌘ + K to focus search or the composer, Ctrl/⌘ + Shift + O to start a new chat, and Ctrl/⌘ + / to open Settings.' })}>
                    <CircleHelp size={15} /> Help
                  </Button>
                  <Button
                    variant="subtle"
                    onClick={async () => {
                      const ok = await copyText('1.0.0')
                      onNotify(ok ? 'Version copied' : 'Could not copy version', ok ? 'success' : 'error')
                    }}
                  >
                    <Copy size={15} /> Copy version
                  </Button>
                </div>
              </section>
            </>
          ) : null}
        </div>
      </div>

      <Modal
        open={authMode !== null}
        onClose={() => setAuthMode(null)}
        title={authMode === 'signup' ? 'Create a demo account' : 'Sign in'}
        description="No real authentication is performed."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAuthMode(null)}>Cancel</Button>
            <Button variant="primary" onClick={submitAuth}>{authMode === 'signup' ? 'Create account' : 'Sign in'}</Button>
          </>
        }
      >
        <div className="form-stack">
          {authMode === 'signup' ? (
            <label><span>Name</span><input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your name" /></label>
          ) : null}
          <label><span>Email</span><input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" /></label>
          <label><span>Password</span><input type="password" placeholder="Demo only" disabled /></label>
        </div>
      </Modal>

      <Modal open={info !== null} onClose={() => setInfo(null)} title={info?.title ?? ''} size="sm">
        <p className="confirm-message">{info?.body}</p>
        <Button variant="subtle" size="sm" onClick={() => setInfo(null)}>Got it</Button>
      </Modal>
    </div>
  )
}
