import { useRef } from 'react'
import { Undo2, Redo2, Download, Upload, Trash2, Play, AlertCircle, Sun, Moon, Zap } from 'lucide-react'
import { useWorkflowStore } from '@/store/workflowStore'
import { useThemeStore, type Theme } from '@/store/themeStore'
import { cn } from '@/utils/cn'

interface TopbarProps {
  sandboxOpen: boolean
  onToggleSandbox: () => void
}

const THEMES: { id: Theme; icon: React.ElementType; label: string }[] = [
  { id: 'light',    icon: Sun,  label: 'Light' },
  { id: 'dark',     icon: Moon, label: 'Dark' },
  { id: 'midnight', icon: Zap,  label: 'Midnight' },
]

export function Topbar({ sandboxOpen, onToggleSandbox }: TopbarProps) {
  const { undo, redo, canUndo, canRedo, exportWorkflow, importWorkflow, resetWorkflow, validationErrors, nodes } = useWorkflowStore()
  const { theme, setTheme } = useThemeStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleExport() {
    const blob = new Blob([exportWorkflow()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `workflow-${Date.now()}.json`; a.click()
    URL.revokeObjectURL(url)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => { try { importWorkflow(ev.target?.result as string) } catch { alert('Invalid workflow file.') } }
    reader.readAsText(file); e.target.value = ''
  }

  const errorCount = validationErrors.filter((e) => e.severity === 'error').length
  const warnCount  = validationErrors.filter((e) => e.severity === 'warning').length

  return (
    <header style={{ background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }} className="flex h-12 shrink-0 items-center px-3 gap-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 pr-4">
        <div style={{ background: 'var(--accent)' }} className="flex h-6 w-6 items-center justify-center rounded-md">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="2" r="1.5" fill="white"/>
            <circle cx="2" cy="10" r="1.5" fill="white"/>
            <circle cx="12" cy="10" r="1.5" fill="white"/>
            <line x1="7" y1="2" x2="2" y2="10" stroke="white" strokeWidth="1.2"/>
            <line x1="7" y1="2" x2="12" y2="10" stroke="white" strokeWidth="1.2"/>
          </svg>
        </div>
        <span style={{ color: 'var(--tx-primary)' }} className="text-sm font-semibold tracking-tight">
          Workflow <span style={{ color: 'var(--tx-muted)' }} className="font-normal">Designer</span>
        </span>
      </div>

      <Sep />

      <div className="flex items-center">
        <TIBtn onClick={undo} disabled={!canUndo()} title="Undo (⌘Z)"><Undo2 className="h-3.5 w-3.5" /></TIBtn>
        <TIBtn onClick={redo} disabled={!canRedo()} title="Redo (⌘Y)"><Redo2 className="h-3.5 w-3.5" /></TIBtn>
      </div>

      <Sep />

      <div className="flex items-center">
        <TBtn onClick={handleExport}><Download className="h-3.5 w-3.5" />Export</TBtn>
        <TBtn onClick={() => fileInputRef.current?.click()}><Upload className="h-3.5 w-3.5" />Import</TBtn>
        <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} />
        <TBtn onClick={() => { if (nodes.length && confirm('Clear the canvas?')) resetWorkflow() }} disabled={nodes.length === 0} danger>
          <Trash2 className="h-3.5 w-3.5" />Clear
        </TBtn>
      </div>

      {(errorCount > 0 || warnCount > 0) && (
        <><Sep />
          <div className="flex items-center gap-3 px-1">
            {errorCount > 0 && <span className="flex items-center gap-1 text-xs" style={{ color: '#e05555' }}><AlertCircle className="h-3.5 w-3.5" />{errorCount} error{errorCount !== 1 ? 's' : ''}</span>}
            {warnCount  > 0 && <span className="flex items-center gap-1 text-xs" style={{ color: '#d4a017' }}><AlertCircle className="h-3.5 w-3.5" />{warnCount} warning{warnCount !== 1 ? 's' : ''}</span>}
          </div>
        </>
      )}

      <div className="flex-1" />

      {/* Theme switcher */}
      <div style={{ background: 'var(--bg-panel-alt)', border: '1px solid var(--border)' }} className="flex items-center rounded-md p-0.5 mr-3">
        {THEMES.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTheme(id)}
            title={label}
            className={cn('flex items-center justify-center w-6 h-6 rounded transition-all duration-150')}
            style={{ background: theme === id ? 'var(--bg-panel)' : 'transparent', color: theme === id ? 'var(--accent)' : 'var(--tx-muted)', boxShadow: theme === id ? 'var(--shadow-sm)' : 'none' }}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      {/* Run */}
      <button
        onClick={onToggleSandbox}
        className="flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition-all duration-150"
        style={{ background: sandboxOpen ? 'var(--accent)' : 'var(--bg-panel-alt)', color: sandboxOpen ? 'white' : 'var(--tx-secondary)', border: `1px solid ${sandboxOpen ? 'var(--accent)' : 'var(--border)'}` }}
      >
        <Play className="h-3 w-3" />
        {sandboxOpen ? 'Close Sandbox' : 'Test Workflow'}
      </button>
    </header>
  )
}

function Sep() {
  return <div style={{ background: 'var(--border)' }} className="w-px h-5 mx-1.5 shrink-0" />
}

function TIBtn({ children, disabled, onClick, title }: { children: React.ReactNode; disabled?: boolean; onClick?: () => void; title?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      className="flex items-center justify-center w-7 h-7 rounded transition-colors duration-100"
      style={{ color: disabled ? 'var(--tx-faint)' : 'var(--tx-secondary)', cursor: disabled ? 'not-allowed' : 'pointer' }}
      onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
    >{children}</button>
  )
}

function TBtn({ children, disabled, onClick, danger }: { children: React.ReactNode; disabled?: boolean; onClick?: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="flex items-center gap-1.5 h-7 px-2 rounded text-xs font-medium transition-colors duration-100"
      style={{ color: danger ? 'var(--tx-muted)' : 'var(--tx-secondary)', opacity: disabled ? 0.4 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
      onMouseEnter={e => { if (!disabled) { const el = e.currentTarget as HTMLElement; el.style.background = danger ? 'rgba(224,85,85,0.08)' : 'var(--bg-hover)'; if (danger) el.style.color = '#e05555' } }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = danger ? 'var(--tx-muted)' : 'var(--tx-secondary)' }}
    >{children}</button>
  )
}
