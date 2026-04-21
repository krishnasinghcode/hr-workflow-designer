import type { WorkflowNode, WorkflowEdge, ValidationError } from '@/types/workflow'

// ─── Topological sort / cycle detection (DFS) ────────────────────────────────

export function hasCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean {
  const adjacency = new Map<string, string[]>()
  nodes.forEach((n) => adjacency.set(n.id, []))
  edges.forEach((e) => {
    adjacency.get(e.source)?.push(e.target)
  })

  const WHITE = 0, GRAY = 1, BLACK = 2
  const color = new Map<string, number>()
  nodes.forEach((n) => color.set(n.id, WHITE))

  function dfs(id: string): boolean {
    color.set(id, GRAY)
    for (const neighbor of adjacency.get(id) ?? []) {
      if (color.get(neighbor) === GRAY) return true
      if (color.get(neighbor) === WHITE && dfs(neighbor)) return true
    }
    color.set(id, BLACK)
    return false
  }

  for (const node of nodes) {
    if (color.get(node.id) === WHITE && dfs(node.id)) return true
  }
  return false
}

// ─── Structural validation ────────────────────────────────────────────────────

export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): ValidationError[] {
  const errors: ValidationError[] = []

  if (nodes.length === 0) {
    errors.push({ message: 'Workflow is empty. Add at least a Start and End node.', severity: 'error' })
    return errors
  }

  // Must have exactly one Start node
  const startNodes = nodes.filter((n) => n.type === 'start')
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node.', severity: 'error' })
  } else if (startNodes.length > 1) {
    startNodes.forEach((n) =>
      errors.push({ nodeId: n.id, message: 'Only one Start node is allowed.', severity: 'error' }),
    )
  }

  // Must have at least one End node
  const endNodes = nodes.filter((n) => n.type === 'end')
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node.', severity: 'error' })
  }

  // Detect cycles
  if (hasCycle(nodes, edges)) {
    errors.push({ message: 'Workflow contains a cycle. Loops are not permitted.', severity: 'error' })
  }

  // All non-start nodes must have at least one incoming edge
  const targets = new Set(edges.map((e) => e.target))
  nodes
    .filter((n) => n.type !== 'start')
    .forEach((n) => {
      if (!targets.has(n.id)) {
        errors.push({
          nodeId: n.id,
          message: `Node "${(n.data as { title?: string; endMessage?: string }).title ?? n.type}" has no incoming connection.`,
          severity: 'warning',
        })
      }
    })

  // All non-end nodes must have at least one outgoing edge
  const sources = new Set(edges.map((e) => e.source))
  nodes
    .filter((n) => n.type !== 'end')
    .forEach((n) => {
      if (!sources.has(n.id)) {
        errors.push({
          nodeId: n.id,
          message: `Node "${(n.data as { title?: string }).title ?? n.type}" has no outgoing connection.`,
          severity: 'warning',
        })
      }
    })

  return errors
}

// ─── Topological order (BFS / Kahn's algorithm) ───────────────────────────────

export function topologicalOrder(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): WorkflowNode[] {
  const inDegree = new Map<string, number>()
  const adj = new Map<string, string[]>()

  nodes.forEach((n) => {
    inDegree.set(n.id, 0)
    adj.set(n.id, [])
  })

  edges.forEach((e) => {
    adj.get(e.source)?.push(e.target)
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1)
  })

  const queue = nodes.filter((n) => (inDegree.get(n.id) ?? 0) === 0)
  const ordered: WorkflowNode[] = []

  while (queue.length > 0) {
    const node = queue.shift()!
    ordered.push(node)
    for (const neighbor of adj.get(node.id) ?? []) {
      const deg = (inDegree.get(neighbor) ?? 1) - 1
      inDegree.set(neighbor, deg)
      if (deg === 0) {
        const n = nodes.find((x) => x.id === neighbor)
        if (n) queue.push(n)
      }
    }
  }

  return ordered
}
