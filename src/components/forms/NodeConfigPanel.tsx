import { X, Trash2 } from 'lucide-react'
import { useWorkflowStore } from '@/store/workflowStore'
import { StartForm }    from './StartForm'
import { TaskForm }     from './TaskForm'
import { ApprovalForm } from './ApprovalForm'
import { AutomatedForm } from './AutomatedForm'
import { EndForm }      from './EndForm'
import { NODE_LABELS }  from '@/components/ui/Badge'
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData, WorkflowNode } from '@/types/workflow'

const NODE_ACCENT: Record<string, string> = {
  start:'#22c55e', task:'#3b82f6', approval:'#f59e0b', automated:'#a855f7', end:'#ef4444',
}

export function NodeConfigPanel() {
  const { nodes, selectedNodeId, selectNode, deleteNode } = useWorkflowStore()
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) as WorkflowNode | undefined
  if (!selectedNode) return null

  const accent = NODE_ACCENT[selectedNode.type]

  function renderForm() {
    switch (selectedNode!.type) {
      case 'start':     return <StartForm    nodeId={selectedNode!.id} data={selectedNode!.data as StartNodeData} />
      case 'task':      return <TaskForm     nodeId={selectedNode!.id} data={selectedNode!.data as TaskNodeData} />
      case 'approval':  return <ApprovalForm nodeId={selectedNode!.id} data={selectedNode!.data as ApprovalNodeData} />
      case 'automated': return <AutomatedForm nodeId={selectedNode!.id} data={selectedNode!.data as AutomatedNodeData} />
      case 'end':       return <EndForm      nodeId={selectedNode!.id} data={selectedNode!.data as EndNodeData} />
    }
  }

  return (
    <div className="flex h-full w-72 shrink-0 flex-col animate-slide-in-right" style={{ background: 'var(--bg-panel)', borderLeft: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="w-2 h-2 rounded-full" style={{ background: accent }} />
        <span className="flex-1 text-[13px] font-semibold" style={{ color: 'var(--tx-primary)' }}>
          {NODE_LABELS[selectedNode.type]}
        </span>
        <button
          onClick={() => deleteNode(selectedNode.id)}
          className="flex items-center justify-center w-6 h-6 rounded transition-colors duration-100"
          style={{ color: 'var(--tx-muted)' }}
          onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(224,85,85,0.1)'; el.style.color = '#e05555' }}
          onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = 'var(--tx-muted)' }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => selectNode(null)}
          className="flex items-center justify-center w-6 h-6 rounded transition-colors duration-100"
          style={{ color: 'var(--tx-muted)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx-primary)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--tx-muted)' }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Node ID */}
      <div className="px-4 py-1.5" style={{ borderBottom: '1px solid var(--border)' }}>
        <span className="text-[10px] font-mono" style={{ color: 'var(--tx-faint)' }}>{selectedNode.id}</span>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto px-4 py-4">{renderForm()}</div>

      {/* Footer */}
      <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => deleteNode(selectedNode.id)}
          className="flex items-center justify-center gap-1.5 w-full h-8 rounded-md text-xs font-medium transition-colors duration-100"
          style={{ background: 'rgba(224,85,85,0.08)', color: '#e05555', border: '1px solid rgba(224,85,85,0.2)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(224,85,85,0.15)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(224,85,85,0.08)' }}
        >
          <Trash2 className="h-3.5 w-3.5" />Delete Node
        </button>
      </div>
    </div>
  )
}
