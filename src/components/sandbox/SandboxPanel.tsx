import { useState } from 'react'
import { Play, X, CheckCircle2, XCircle, AlertTriangle, SkipForward, Clock, ChevronRight } from 'lucide-react'
import { useWorkflowStore } from '@/store/workflowStore'
import { useSimulate } from '@/hooks/useSimulate'
import { NODE_LABELS } from '@/components/ui/Badge'
import type { SimulationStepStatus, NodeKind } from '@/types/workflow'

const NODE_ACCENT: Record<string, string> = {
  start:'#22c55e', task:'#3b82f6', approval:'#f59e0b', automated:'#a855f7', end:'#ef4444',
}
const STATUS_ICON: Record<SimulationStepStatus, React.ElementType> = { success: CheckCircle2, error: XCircle, skipped: SkipForward }
const STATUS_COLOR: Record<SimulationStepStatus, string> = { success: '#22c55e', error: '#e05555', skipped: 'var(--tx-muted)' }

export function SandboxPanel({ onClose }: { onClose: () => void }) {
  const { nodes, edges } = useWorkflowStore()
  const { simulate, result, validationErrors, loading, error, reset } = useSimulate()
  const [ran, setRan] = useState(false)

  async function handleRun() { setRan(true); await simulate(nodes, edges) }

  return (
    <div className="flex h-full w-96 shrink-0 flex-col animate-slide-in-right" style={{ background: 'var(--bg-panel)', borderLeft: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <Play className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
        <span className="flex-1 text-[13px] font-semibold" style={{ color: 'var(--tx-primary)' }}>Workflow Sandbox</span>
        <button onClick={onClose} className="flex items-center justify-center w-6 h-6 rounded transition-colors"
          style={{ color: 'var(--tx-muted)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
        ><X className="h-3.5 w-3.5" /></button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 px-4 py-2 text-[11px]" style={{ color: 'var(--tx-muted)', borderBottom: '1px solid var(--border)' }}>
        <span>{nodes.length} nodes</span>
        <ChevronRight className="h-3 w-3" />
        <span>{edges.length} edges</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Validation errors */}
        {ran && validationErrors.length > 0 && (
          <div className="p-4 flex flex-col gap-2" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tx-muted)' }}>Validation</p>
            {validationErrors.map((err, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg p-2.5 text-[12px]"
                style={{ background: err.severity === 'error' ? 'rgba(224,85,85,0.08)' : 'rgba(212,160,23,0.08)', color: err.severity === 'error' ? '#e05555' : '#d4a017', border: `1px solid ${err.severity === 'error' ? 'rgba(224,85,85,0.2)' : 'rgba(212,160,23,0.2)'}` }}
              >
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{err.message}</span>
              </div>
            ))}
          </div>
        )}

        {error && <div className="m-4 rounded-lg p-3 text-[12px]" style={{ background: 'rgba(224,85,85,0.08)', color: '#e05555', border: '1px solid rgba(224,85,85,0.2)' }}>{error}</div>}

        {result && (
          <div className="flex flex-col gap-4 p-4">
            {/* Summary card */}
            <div className="rounded-lg p-3" style={{ background: result.success ? 'rgba(34,197,94,0.08)' : 'rgba(224,85,85,0.08)', border: `1px solid ${result.success ? 'rgba(34,197,94,0.2)' : 'rgba(224,85,85,0.2)'}` }}>
              <div className="flex items-center gap-2">
                {result.success ? <CheckCircle2 className="h-4 w-4" style={{ color: '#22c55e' }} /> : <XCircle className="h-4 w-4" style={{ color: '#e05555' }} />}
                <span className="text-[13px] font-semibold" style={{ color: result.success ? '#22c55e' : '#e05555' }}>
                  {result.success ? 'Simulation Passed' : 'Simulation Failed'}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2 text-[11px]" style={{ color: 'var(--tx-muted)' }}>
                <Clock className="h-3 w-3" />
                <span>{(result.totalDurationMs / 1000).toFixed(2)}s total · {result.steps.length} steps</span>
              </div>
              {result.summary && <p className="mt-1.5 text-[11px]" style={{ color: 'var(--tx-secondary)' }}>{result.summary}</p>}
            </div>

            {/* Timeline */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--tx-muted)' }}>Execution Log</p>
              {result.steps.map((step, i) => {
                const StatusIcon = STATUS_ICON[step.status]
                const accent = NODE_ACCENT[step.nodeKind as NodeKind] ?? 'var(--accent)'
                return (
                  <div key={step.nodeId} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full" style={{ background: accent + '18', border: `1px solid ${accent}30` }}>
                        <StatusIcon className="h-3 w-3" style={{ color: STATUS_COLOR[step.status] }} />
                      </div>
                      {i < result.steps.length - 1 && <div className="w-px flex-1 my-1" style={{ background: 'var(--border)' }} />}
                    </div>
                    <div className="pb-4 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[12.5px] font-medium truncate" style={{ color: 'var(--tx-primary)' }}>{step.nodeTitle}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ background: accent + '18', color: accent }}>
                          {NODE_LABELS[step.nodeKind as NodeKind]}
                        </span>
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--tx-muted)' }}>{step.message}</p>
                      <p className="text-[10px] mt-0.5 font-mono" style={{ color: 'var(--tx-faint)' }}>{step.durationMs}ms</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {!ran && (
          <div className="flex flex-col items-center justify-center h-52 text-center px-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3" style={{ background: 'var(--accent-muted)' }}>
              <Play className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            </div>
            <p className="text-[13px] font-medium" style={{ color: 'var(--tx-primary)' }}>Ready to simulate</p>
            <p className="text-[11px] mt-1" style={{ color: 'var(--tx-muted)' }}>Build your workflow then click Run</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 flex gap-2" style={{ borderTop: '1px solid var(--border)' }}>
        <button
          onClick={handleRun}
          disabled={loading || nodes.length === 0}
          className="flex items-center justify-center gap-1.5 flex-1 h-8 rounded-md text-xs font-medium transition-all duration-150"
          style={{ background: 'var(--accent)', color: 'white', opacity: (loading || nodes.length === 0) ? 0.5 : 1, cursor: (loading || nodes.length === 0) ? 'not-allowed' : 'pointer' }}
        >
          {loading ? <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" /> : <Play className="h-3 w-3" />}
          {loading ? 'Running…' : 'Run Simulation'}
        </button>
        {ran && (
          <button onClick={() => { reset(); setRan(false) }}
            className="flex items-center justify-center h-8 px-3 rounded-md text-xs font-medium transition-colors"
            style={{ background: 'var(--bg-panel-alt)', color: 'var(--tx-secondary)', border: '1px solid var(--border)' }}
          >Reset</button>
        )}
      </div>
    </div>
  )
}
