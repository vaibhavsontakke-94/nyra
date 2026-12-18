import { useState } from 'react'
import {
  Check,
  Copy,
  Info,
  Keyboard,
  LayoutPanelTop,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  UserRound,
} from 'lucide-react'
import type { AppSettings, ResolvedTheme, ThemeMode } from '../../types'
import { copyText } from '../../utils'
import { Button } from '../ui/Button'
import { SegmentedControl } from '../ui/SegmentedControl'
import { Toggle } from '../ui/Toggle'
import { EmptyWorkspace } from '../workspaces/EmptyWorkspace'

type SectionId = 'account' | 'appearance' | 'website' | 'chat' | 'about'

interface SettingsViewProps {
  settings: AppSettings
  onPatch: (patch: Partial<AppSettings>) => void
  themeMode: ThemeMode
  resolvedTheme: ResolvedTheme
  onThemeMode: (mode: ThemeMode) => void
  onNotify: (message: string, tone?: 'default' | 'success' | 'error') => void
}

const sections: { id: SectionId; label: string; icon: typeof UserRound }[] = [
  { id: 'account', label: 'Account', icon: UserRound },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'website', label: 'Website', icon: SlidersHorizontal },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'about', label: 'About', icon: Info },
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
  onNotify,
}: SettingsViewProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('appearance')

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
                  <p>Profile and session controls.</p>
                </div>
                <EmptyWorkspace
                  icon={<UserRound size={24} />}
                  title="No account connected"
                  description="Account actions will appear here when a service is connected."
                  compact
                />
              </section>

              <section className="settings-card">
                <div className="settings-card-head">
                  <h2>Account information</h2>
                  <p>Current session state.</p>
                </div>
                <div className="info-grid">
                  <div><span>Status</span><strong>Not connected</strong></div>
                </div>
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
                  Every surface, border, and text color adapts with the theme.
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
              </section>

              <section className="settings-card">
                <div className="settings-card-head"><h2>Interface density</h2><p>Spacing across navigation and messages.</p></div>
                <Toggle
                  label="Comfortable density"
                  description="Use more space between items."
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
                  <div className="setting-label"><LayoutPanelTop size={16} /><div><strong>Response width</strong><span>Line length for assistant replies.</span></div></div>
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
            <section className="settings-card about-card">
              <div className="about-hero">
                <div className="about-logo"><Sparkles size={24} /></div>
                <div><h2>Nyra AI</h2><p>A calm, focused workspace for thinking with AI.</p></div>
              </div>
              <div className="info-grid">
                <div><span>Version</span><strong>1.0.0</strong></div>
              </div>
              <div className="about-actions">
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
          ) : null}
        </div>
      </div>
    </div>
  )
}
