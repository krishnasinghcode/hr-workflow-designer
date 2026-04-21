import { type DragEvent } from 'react'
import { Play, CheckSquare, ThumbsUp, Zap, Square } from 'lucide-react'
import { NODE_LABELS } from '@/components/ui/Badge'
import type { NodeKind } from '@/types/workflow'

interface NodeTypeConfig { kind: NodeKind; icon: React.ElementType; description: string }

const NODE_PALETTE: NodeTypeConfig[] = [
  { kind: 'start',     icon: Play,        description: 'Workflow entry point' },
  { kind: 'task',      icon: CheckSquare, description: 'Human task or action' },
  { kind: 'approval',  icon: ThumbsUp,    description: 'Requires sign-off' },
  { kind: 'automated', icon: Zap,         description: 'System-triggered action' },
  { kind: 'end',       icon: Square,      description: 'Workflow completion' },
]

const NODE_ACCENT: Record<NodeKind, string> = {
  start:     '#22c55e',
  task:      '#3b82f6',
  approval:  '#f59e0b',
  automated: '#a855f7',
  end:       '#ef4444',
}

function DraggableNode({ kind, icon: Icon, description }: NodeTypeConfig) {
  function onDragStart(e: DragEvent<HTMLDivElement>) {
    e.dataTransfer.setData('application/workflow-node', kind)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group flex cursor-grab items-center gap-3 rounded-lg px-3 py-2.5 select-none active:cursor-grabbing transition-all duration-100"
      style={{ border: '1px solid var(--border)' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)' }}
    >
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
        style={{ background: NODE_ACCENT[kind] + '18', color: NODE_ACCENT[kind] }}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-medium leading-none mb-0.5" style={{ color: 'var(--tx-primary)' }}>
          {NODE_LABELS[kind]}
        </p>
        <p className="text-[11px] truncate" style={{ color: 'var(--tx-muted)' }}>{description}</p>
      </div>
      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-100">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: 'var(--tx-faint)' }}>
          <path d="M2 4h8M2 8h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  )
}

export function NodePalette() {
  return (
    <aside className="flex h-full w-56 shrink-0 flex-col" style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}>
      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: 'var(--tx-muted)' }}>Nodes</p>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--tx-faint)' }}>Drag onto canvas</p>
      </div>

      <div className="flex flex-col gap-1 overflow-y-auto p-2">
        {NODE_PALETTE.map((config) => (
          <DraggableNode key={config.kind} {...config} />
        ))}
      </div>

      <div className="mt-auto p-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="rounded-lg p-3" style={{ background: 'var(--bg-panel-alt)' }}>
          <p className="text-[11px] font-medium mb-1.5" style={{ color: 'var(--tx-secondary)' }}>Shortcuts</p>
          {[['⌘Z / ⌘Y', 'Undo / Redo'], ['Delete', 'Remove node'], ['Drag handle', 'Connect']].map(([key, label]) => (
            <div key={key} className="flex items-center justify-between py-0.5">
              <span className="text-[11px]" style={{ color: 'var(--tx-muted)' }}>{label}</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-active)', color: 'var(--tx-secondary)', fontFamily: 'monospace' }}>{key}</kbd>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
