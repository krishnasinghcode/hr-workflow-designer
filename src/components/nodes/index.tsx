import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { BaseNode } from './BaseNode'
import { useWorkflowStore } from '@/store/workflowStore'
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
} from '@/types/workflow'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function useNodeErrors(nodeId: string) {
  const errors = useWorkflowStore((s) => s.validationErrors)
  return errors.filter((e) => e.nodeId === nodeId)
}

// ─── Start Node ───────────────────────────────────────────────────────────────

export const StartNode = memo(function StartNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as StartNodeData
  const errors = useNodeErrors(id)
  const metaCount = nodeData.metadata?.length ?? 0

  return (
    <BaseNode
      kind="start"
      title={nodeData.title || 'Workflow Start'}
      subtitle={metaCount > 0 ? `${metaCount} metadata field${metaCount !== 1 ? 's' : ''}` : undefined}
      selected={selected}
      hasTarget={false}
      validationErrors={errors}
    />
  )
})

// ─── Task Node ────────────────────────────────────────────────────────────────

export const TaskNode = memo(function TaskNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as TaskNodeData
  const errors = useNodeErrors(id)

  return (
    <BaseNode
      kind="task"
      title={nodeData.title || 'Task'}
      subtitle={nodeData.assignee ? `Assigned to ${nodeData.assignee}` : 'Unassigned'}
      selected={selected}
      validationErrors={errors}
    >
      {nodeData.dueDate && (
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-surface-400">Due:</span>
          <span className="text-[10px] font-medium text-surface-600">{nodeData.dueDate}</span>
        </div>
      )}
    </BaseNode>
  )
})

// ─── Approval Node ────────────────────────────────────────────────────────────

export const ApprovalNode = memo(function ApprovalNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as ApprovalNodeData
  const errors = useNodeErrors(id)

  return (
    <BaseNode
      kind="approval"
      title={nodeData.title || 'Approval'}
      subtitle={nodeData.approverRole ? `Approver: ${nodeData.approverRole}` : undefined}
      selected={selected}
      validationErrors={errors}
    >
      {nodeData.autoApproveThreshold > 0 && (
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-surface-400">Auto-approve at:</span>
          <span className="text-[10px] font-medium text-surface-600">
            {nodeData.autoApproveThreshold}%
          </span>
        </div>
      )}
    </BaseNode>
  )
})

// ─── Automated Step Node ──────────────────────────────────────────────────────

export const AutomatedNode = memo(function AutomatedNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as AutomatedNodeData
  const errors = useNodeErrors(id)
  const paramCount = Object.keys(nodeData.actionParams ?? {}).length

  return (
    <BaseNode
      kind="automated"
      title={nodeData.title || 'Automated Step'}
      subtitle={nodeData.actionId ? `Action: ${nodeData.actionId}` : 'No action selected'}
      selected={selected}
      validationErrors={errors}
    >
      {paramCount > 0 && (
        <span className="text-[10px] text-surface-400">
          {paramCount} param{paramCount !== 1 ? 's' : ''} configured
        </span>
      )}
    </BaseNode>
  )
})

// ─── End Node ─────────────────────────────────────────────────────────────────

export const EndNode = memo(function EndNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as EndNodeData
  const errors = useNodeErrors(id)

  return (
    <BaseNode
      kind="end"
      title={nodeData.endMessage || 'Workflow End'}
      subtitle={nodeData.summaryFlag ? 'Summary enabled' : undefined}
      selected={selected}
      hasSource={false}
      validationErrors={errors}
    />
  )
})

// ─── Node type map for React Flow ─────────────────────────────────────────────

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
}
