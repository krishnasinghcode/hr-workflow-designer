import { useState, useEffect } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { NodePalette } from '@/components/sidebar/NodePalette'
import { WorkflowCanvas } from '@/components/sidebar/WorkflowCanvas'
import { NodeConfigPanel } from '@/components/forms/NodeConfigPanel'
import { SandboxPanel } from '@/components/sandbox/SandboxPanel'
import { Topbar } from '@/components/sidebar/Topbar'
import { useWorkflowStore } from '@/store/workflowStore'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { initTheme } from '@/store/themeStore'

initTheme()

function AppInner() {
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const { loadFromStorage, selectedNodeId } = useWorkflowStore()

  useEffect(() => { loadFromStorage() }, [loadFromStorage])
  useKeyboardShortcuts()

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden" style={{ background: 'var(--bg-app)' }}>
      <Topbar sandboxOpen={sandboxOpen} onToggleSandbox={() => setSandboxOpen((o) => !o)} />
      <div className="flex flex-1 overflow-hidden">
        <NodePalette />
        <WorkflowCanvas />
        {sandboxOpen
          ? <SandboxPanel onClose={() => setSandboxOpen(false)} />
          : selectedNodeId && <NodeConfigPanel />
        }
      </div>
    </div>
  )
}

export function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  )
}
