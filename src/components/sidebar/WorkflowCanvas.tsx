import { useCallback, type DragEvent } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  type Connection,
  type Edge,
  BackgroundVariant,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useWorkflowStore } from '@/store/workflowStore'
import { nodeTypes } from '@/components/nodes'
import { generateId } from '@/utils/cn'
import { validateWorkflow } from '@/utils/graphValidation'
import type { NodeKind, WorkflowNode, WorkflowEdge } from '@/types/workflow'

const DEFAULT_NODE_DATA: Record<NodeKind, object> = {
  start:     { kind: 'start',     title: 'Workflow Start',  metadata: [] },
  task:      { kind: 'task',      title: 'New Task',        description: '', assignee: '', dueDate: '', customFields: [] },
  approval:  { kind: 'approval',  title: 'Approval',        approverRole: 'Manager', autoApproveThreshold: 0 },
  automated: { kind: 'automated', title: 'Automated Step',  actionId: '', actionParams: {} },
  end:       { kind: 'end',       endMessage: 'Workflow complete', summaryFlag: false },
}

const NODE_COLORS: Record<string, string> = {
  start: '#22c55e', task: '#3b82f6', approval: '#f59e0b', automated: '#a855f7', end: '#ef4444',
}

export function WorkflowCanvas() {
  const { nodes, edges, selectedNodeId, setNodes, setEdges, addNode, selectNode, setValidationErrors } = useWorkflowStore()

  const onConnect = useCallback((connection: Connection) => {
    const newEdge: WorkflowEdge = { id: generateId(), source: connection.source!, target: connection.target!, animated: true }
    const updated = addEdge(newEdge, edges as Edge[]) as WorkflowEdge[]
    setEdges(updated)
    setValidationErrors(validateWorkflow(nodes, updated))
  }, [edges, nodes, setEdges, setValidationErrors])

  const onNodesChange = useCallback((changes: import('@xyflow/react').NodeChange[]) => {
    const updated = nodes.map((node) => {
      const change = changes.find((c) => c.type === 'position' && 'id' in c && c.id === node.id) as
        (import('@xyflow/react').NodePositionChange & { position?: { x: number; y: number } }) | undefined
      return change?.position ? { ...node, position: change.position } : node
    })
    const removed = changes.filter((c) => c.type === 'remove').map((c) => ('id' in c ? c.id : ''))
    const final = removed.length ? updated.filter((n) => !removed.includes(n.id)) : updated
    if (JSON.stringify(final) !== JSON.stringify(nodes)) {
      setNodes(final)
      setValidationErrors(validateWorkflow(final, edges))
    }
  }, [nodes, edges, setNodes, setValidationErrors])

  const onEdgesChange = useCallback((changes: import('@xyflow/react').EdgeChange[]) => {
    const removed = changes.filter((c) => c.type === 'remove').map((c) => ('id' in c ? c.id : ''))
    if (removed.length) {
      const updated = edges.filter((e) => !removed.includes(e.id))
      setEdges(updated)
      setValidationErrors(validateWorkflow(nodes, updated))
    }
  }, [edges, nodes, setEdges, setValidationErrors])

  const onNodeClick  = useCallback((_: React.MouseEvent, node: import('@xyflow/react').Node) => { selectNode(node.id) }, [selectNode])
  const onPaneClick  = useCallback(() => { selectNode(null) }, [selectNode])
  const onDragOver   = useCallback((e: DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }, [])

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const kind = e.dataTransfer.getData('application/workflow-node') as NodeKind
    if (!kind) return
    const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
    const position = { x: e.clientX - bounds.left - 90, y: e.clientY - bounds.top - 30 }
    const newNode: WorkflowNode = { id: generateId(), type: kind, position, data: { ...DEFAULT_NODE_DATA[kind] } as WorkflowNode['data'] }
    addNode(newNode)
    selectNode(newNode.id)
    setValidationErrors(validateWorkflow([...nodes, newNode], edges))
  }, [nodes, edges, addNode, selectNode, setValidationErrors])

  return (
    <div className="flex-1 h-full" onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes.map((n) => ({ ...n, selected: selectedNodeId === n.id }))}
        edges={edges.map((e) => ({ ...e, type: 'smoothstep' }))}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode={null}
        proOptions={{ hideAttribution: true }}
      >
        {/* Background — color pulled from CSS var at runtime */}
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />

        {/* Controls — no hardcoded class overrides, CSS handles theming */}
        <Controls showInteractive={false} />

        {/* MiniMap — no hardcoded class overrides */}
        <MiniMap
          nodeColor={(node) => NODE_COLORS[node.type ?? ''] ?? 'var(--tx-faint)'}
          maskColor="var(--canvas-bg)"
          style={{ opacity: 0.9 }}
        />
      </ReactFlow>
    </div>
  )
}
