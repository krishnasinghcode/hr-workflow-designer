// ─── Node Types ───────────────────────────────────────────────────────────────

export type NodeKind =
  | 'start'
  | 'task'
  | 'approval'
  | 'automated'
  | 'end'

// ─── Per-node data shapes ─────────────────────────────────────────────────────

export interface KeyValuePair {
  id: string
  key: string
  value: string
}

export interface StartNodeData {
  kind: 'start'
  title: string
  metadata: KeyValuePair[]
}

export interface TaskNodeData {
  kind: 'task'
  title: string
  description: string
  assignee: string
  dueDate: string
  customFields: KeyValuePair[]
}

export interface ApprovalNodeData {
  kind: 'approval'
  title: string
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'CEO'
  autoApproveThreshold: number
}

export interface AutomatedNodeData {
  kind: 'automated'
  title: string
  actionId: string
  actionParams: Record<string, string>
}

export interface EndNodeData {
  kind: 'end'
  endMessage: string
  summaryFlag: boolean
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData

// ─── React Flow compatible node ───────────────────────────────────────────────

export interface WorkflowNode {
  id: string
  type: NodeKind
  position: { x: number; y: number }
  data: WorkflowNodeData
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  animated?: boolean
}

// ─── Serialized workflow (sent to /simulate) ──────────────────────────────────

export interface WorkflowGraph {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationError {
  nodeId?: string
  message: string
  severity: 'error' | 'warning'
}

// ─── API shapes ───────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string
  label: string
  params: string[]
}

export type SimulationStepStatus = 'success' | 'skipped' | 'error'

export interface SimulationStep {
  nodeId: string
  nodeKind: NodeKind
  nodeTitle: string
  status: SimulationStepStatus
  message: string
  durationMs: number
}

export interface SimulationResult {
  success: boolean
  totalDurationMs: number
  steps: SimulationStep[]
  summary?: string
}

// ─── History (undo/redo) ──────────────────────────────────────────────────────

export interface HistorySnapshot {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  timestamp: number
}
