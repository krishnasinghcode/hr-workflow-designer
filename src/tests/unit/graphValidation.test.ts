import { describe, it, expect } from 'vitest'
import { hasCycle, validateWorkflow, topologicalOrder } from '@/utils/graphValidation'
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeNode(id: string, type: WorkflowNode['type']): WorkflowNode {
  const dataMap: Record<string, object> = {
    start: { kind: 'start', title: 'Start', metadata: [] },
    task: { kind: 'task', title: 'Task', description: '', assignee: '', dueDate: '', customFields: [] },
    approval: { kind: 'approval', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 },
    automated: { kind: 'automated', title: 'Auto', actionId: '', actionParams: {} },
    end: { kind: 'end', endMessage: 'Done', summaryFlag: false },
  }
  return { id, type, position: { x: 0, y: 0 }, data: dataMap[type] as WorkflowNode['data'] }
}

function makeEdge(id: string, source: string, target: string): WorkflowEdge {
  return { id, source, target }
}

// ─── hasCycle ─────────────────────────────────────────────────────────────────

describe('hasCycle', () => {
  it('returns false for an empty graph', () => {
    expect(hasCycle([], [])).toBe(false)
  })

  it('returns false for a linear chain', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'task'), makeNode('c', 'end')]
    const edges = [makeEdge('e1', 'a', 'b'), makeEdge('e2', 'b', 'c')]
    expect(hasCycle(nodes, edges)).toBe(false)
  })

  it('returns false for a diamond graph (valid branching)', () => {
    const nodes = [
      makeNode('a', 'start'),
      makeNode('b', 'task'),
      makeNode('c', 'approval'),
      makeNode('d', 'end'),
    ]
    const edges = [
      makeEdge('e1', 'a', 'b'),
      makeEdge('e2', 'a', 'c'),
      makeEdge('e3', 'b', 'd'),
      makeEdge('e4', 'c', 'd'),
    ]
    expect(hasCycle(nodes, edges)).toBe(false)
  })

  it('detects a simple 2-node cycle', () => {
    const nodes = [makeNode('a', 'task'), makeNode('b', 'task')]
    const edges = [makeEdge('e1', 'a', 'b'), makeEdge('e2', 'b', 'a')]
    expect(hasCycle(nodes, edges)).toBe(true)
  })

  it('detects a 3-node cycle', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'task'), makeNode('c', 'approval')]
    const edges = [
      makeEdge('e1', 'a', 'b'),
      makeEdge('e2', 'b', 'c'),
      makeEdge('e3', 'c', 'a'),
    ]
    expect(hasCycle(nodes, edges)).toBe(true)
  })

  it('detects a self-loop', () => {
    const nodes = [makeNode('a', 'task')]
    const edges = [makeEdge('e1', 'a', 'a')]
    expect(hasCycle(nodes, edges)).toBe(true)
  })
})

// ─── validateWorkflow ─────────────────────────────────────────────────────────

describe('validateWorkflow', () => {
  it('returns error for empty workflow', () => {
    const errors = validateWorkflow([], [])
    expect(errors).toHaveLength(1)
    expect(errors[0].severity).toBe('error')
  })

  it('returns error if no Start node', () => {
    const nodes = [makeNode('a', 'task'), makeNode('b', 'end')]
    const edges = [makeEdge('e1', 'a', 'b')]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.some((e) => e.message.includes('Start node'))).toBe(true)
  })

  it('returns error if no End node', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'task')]
    const edges = [makeEdge('e1', 'a', 'b')]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.some((e) => e.message.includes('End node'))).toBe(true)
  })

  it('returns error for multiple Start nodes', () => {
    const nodes = [makeNode('s1', 'start'), makeNode('s2', 'start'), makeNode('e', 'end')]
    const edges = [makeEdge('e1', 's1', 'e'), makeEdge('e2', 's2', 'e')]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.some((e) => e.message.includes('one Start'))).toBe(true)
  })

  it('returns error for a cycle', () => {
    const nodes = [makeNode('s', 'start'), makeNode('a', 'task'), makeNode('b', 'task'), makeNode('e', 'end')]
    const edges = [
      makeEdge('e1', 's', 'a'),
      makeEdge('e2', 'a', 'b'),
      makeEdge('e3', 'b', 'a'),
      makeEdge('e4', 'b', 'e'),
    ]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.some((e) => e.message.toLowerCase().includes('cycle'))).toBe(true)
  })

  it('warns about disconnected nodes', () => {
    const nodes = [makeNode('s', 'start'), makeNode('orphan', 'task'), makeNode('e', 'end')]
    const edges = [makeEdge('e1', 's', 'e')]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.some((e) => e.severity === 'warning' && e.nodeId === 'orphan')).toBe(true)
  })

  it('passes a valid linear workflow', () => {
    const nodes = [
      makeNode('s', 'start'),
      makeNode('t', 'task'),
      makeNode('a', 'approval'),
      makeNode('e', 'end'),
    ]
    const edges = [
      makeEdge('e1', 's', 't'),
      makeEdge('e2', 't', 'a'),
      makeEdge('e3', 'a', 'e'),
    ]
    const errors = validateWorkflow(nodes, edges)
    expect(errors.filter((e) => e.severity === 'error')).toHaveLength(0)
  })
})

// ─── topologicalOrder ─────────────────────────────────────────────────────────

describe('topologicalOrder', () => {
  it('returns nodes in correct execution order', () => {
    const nodes = [makeNode('s', 'start'), makeNode('t', 'task'), makeNode('e', 'end')]
    const edges = [makeEdge('e1', 's', 't'), makeEdge('e2', 't', 'e')]
    const order = topologicalOrder(nodes, edges)
    expect(order.map((n) => n.id)).toEqual(['s', 't', 'e'])
  })

  it('returns empty array for empty graph', () => {
    expect(topologicalOrder([], [])).toHaveLength(0)
  })

  it('places start node first', () => {
    const nodes = [makeNode('t', 'task'), makeNode('s', 'start'), makeNode('e', 'end')]
    const edges = [makeEdge('e1', 's', 't'), makeEdge('e2', 't', 'e')]
    const order = topologicalOrder(nodes, edges)
    expect(order[0].id).toBe('s')
  })
})
