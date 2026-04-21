import { memo, type ReactNode } from 'react'
import { Handle, Position } from '@xyflow/react'
import { NODE_LABELS } from '@/components/ui/Badge'
import type { NodeKind, ValidationError } from '@/types/workflow'
import { AlertTriangle } from 'lucide-react'

const NODE_ACCENT: Record<NodeKind, string> = {
  start:     '#22c55e',
  task:      '#3b82f6',
  approval:  '#f59e0b',
  automated: '#a855f7',
  end:       '#ef4444',
}

interface BaseNodeProps {
  kind: NodeKind
  title: string
  subtitle?: string
  children?: ReactNode
  selected?: boolean
  hasSource?: boolean
  hasTarget?: boolean
  validationErrors?: ValidationError[]
}

export const BaseNode = memo(function BaseNode({
  kind, title, subtitle, children, selected,
  hasSource = true, hasTarget = true,
  validationErrors = [],
}: BaseNodeProps) {
  const accent = NODE_ACCENT[kind]
  const hasError   = validationErrors.some((e) => e.severity === 'error')
  const hasWarning = validationErrors.some((e) => e.severity === 'warning')

  const borderColor = hasError
    ? '#e05555'
    : hasWarning
    ? '#d4a017'
    : selected
    ? 'var(--accent)'
    : 'var(--border)'

  const boxShadow = selected
    ? '0 0 0 3px var(--node-ring), var(--shadow-md)'
    : 'var(--shadow-sm)'

  return (
    <div
      style={{
        background: 'var(--bg-panel)',
        border: `1px solid ${borderColor}`,
        borderRadius: '10px',
        boxShadow,
        minWidth: '180px',
        maxWidth: '240px',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
      }}
    >
      {/* Top accent stripe */}
      <div style={{ height: '3px', background: accent, borderRadius: '10px 10px 0 0' }} />

      {/* Header */}
      <div className="px-3 pt-2 pb-2">
        <div className="flex items-center gap-1.5 mb-1">
          <span
            className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded"
            style={{ background: accent + '18', color: accent }}
          >
            {NODE_LABELS[kind]}
          </span>
          {(hasError || hasWarning) && (
            <AlertTriangle className="h-3 w-3" style={{ color: hasError ? '#e05555' : '#d4a017' }} />
          )}
        </div>
        <p className="text-[13px] font-semibold leading-snug truncate" style={{ color: 'var(--tx-primary)' }}>
          {title || <span style={{ color: 'var(--tx-faint)', fontWeight: 400, fontStyle: 'italic' }}>Untitled</span>}
        </p>
        {subtitle && (
          <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--tx-muted)' }}>{subtitle}</p>
        )}
      </div>

      {children && (
        <div className="px-3 pb-2.5" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="pt-2">{children}</div>
        </div>
      )}

      {hasTarget && (
        <Handle type="target" position={Position.Top}
          style={{ top: -5, background: 'var(--bg-panel)', border: '2px solid var(--border-strong)', width: 10, height: 10, borderRadius: '50%' }}
        />
      )}
      {hasSource && (
        <Handle type="source" position={Position.Bottom}
          style={{ bottom: -5, background: 'var(--bg-panel)', border: '2px solid var(--border-strong)', width: 10, height: 10, borderRadius: '50%' }}
        />
      )}
    </div>
  )
})
