import { describe, it, expect, beforeEach } from 'vitest'
import { useWorkflowStore } from '@/store/workflowStore'
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow'

function makeNode(id: string): WorkflowNode {
  return {
    id,
    type: 'task',
    position: { x: 0, y: 0 },
    data: { kind: 'task', title: `Task ${id}`, description: '', assignee: '', dueDate: '', customFields: [] },
  }
}

function makeEdge(id: string, source: string, target: string): WorkflowEdge {
  return { id, source, target }
}

describe('workflowStore', () => {
  beforeEach(() => {
    // Reset store between tests
    useWorkflowStore.setState({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      validationErrors: [],
      past: [],
      future: [],
    })
  })

  describe('addNode', () => {
    it('adds a node to the store', () => {
      const node = makeNode('n1')
      useWorkflowStore.getState().addNode(node)
      expect(useWorkflowStore.getState().nodes).toHaveLength(1)
      expect(useWorkflowStore.getState().nodes[0].id).toBe('n1')
    })

    it('records history on add', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      expect(useWorkflowStore.getState().past).toHaveLength(1)
    })
  })

  describe('deleteNode', () => {
    it('removes the node', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().deleteNode('n1')
      expect(useWorkflowStore.getState().nodes).toHaveLength(0)
    })

    it('also removes connected edges', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().addNode(makeNode('n2'))
      useWorkflowStore.getState().setEdges([makeEdge('e1', 'n1', 'n2')])
      useWorkflowStore.getState().deleteNode('n1')
      expect(useWorkflowStore.getState().edges).toHaveLength(0)
    })

    it('deselects node if it was selected', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().selectNode('n1')
      useWorkflowStore.getState().deleteNode('n1')
      expect(useWorkflowStore.getState().selectedNodeId).toBeNull()
    })
  })

  describe('updateNodeData', () => {
    it('updates node data without replacing other fields', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().updateNodeData('n1', { title: 'Updated Title' })
      const node = useWorkflowStore.getState().nodes[0]
      expect((node.data as { title: string }).title).toBe('Updated Title')
      // position should be unchanged
      expect(node.position).toEqual({ x: 0, y: 0 })
    })
  })

  describe('undo / redo', () => {
    it('undoes an addNode', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      expect(useWorkflowStore.getState().nodes).toHaveLength(1)
      useWorkflowStore.getState().undo()
      expect(useWorkflowStore.getState().nodes).toHaveLength(0)
    })

    it('redoes after undo', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().undo()
      useWorkflowStore.getState().redo()
      expect(useWorkflowStore.getState().nodes).toHaveLength(1)
    })

    it('canUndo returns false on fresh store', () => {
      expect(useWorkflowStore.getState().canUndo()).toBe(false)
    })

    it('canRedo returns false before any undo', () => {
      expect(useWorkflowStore.getState().canRedo()).toBe(false)
    })

    it('canUndo returns true after addNode', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      expect(useWorkflowStore.getState().canUndo()).toBe(true)
    })

    it('clears future on new action after undo', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().undo()
      useWorkflowStore.getState().addNode(makeNode('n2'))
      expect(useWorkflowStore.getState().canRedo()).toBe(false)
    })
  })

  describe('selectNode', () => {
    it('sets selectedNodeId', () => {
      useWorkflowStore.getState().selectNode('n1')
      expect(useWorkflowStore.getState().selectedNodeId).toBe('n1')
    })

    it('clears selectedNodeId when null passed', () => {
      useWorkflowStore.getState().selectNode('n1')
      useWorkflowStore.getState().selectNode(null)
      expect(useWorkflowStore.getState().selectedNodeId).toBeNull()
    })
  })

  describe('exportWorkflow / importWorkflow', () => {
    it('exports nodes and edges as valid JSON', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      const json = useWorkflowStore.getState().exportWorkflow()
      const parsed = JSON.parse(json) as { nodes: WorkflowNode[]; edges: WorkflowEdge[] }
      expect(parsed.nodes).toHaveLength(1)
      expect(parsed.edges).toHaveLength(0)
    })

    it('imports from valid JSON', () => {
      const json = JSON.stringify({ nodes: [makeNode('imported')], edges: [] })
      useWorkflowStore.getState().importWorkflow(json)
      expect(useWorkflowStore.getState().nodes[0].id).toBe('imported')
    })

    it('throws on invalid JSON', () => {
      expect(() => useWorkflowStore.getState().importWorkflow('not-json')).toThrow()
    })
  })

  describe('resetWorkflow', () => {
    it('clears all nodes and edges', () => {
      useWorkflowStore.getState().addNode(makeNode('n1'))
      useWorkflowStore.getState().resetWorkflow()
      expect(useWorkflowStore.getState().nodes).toHaveLength(0)
      expect(useWorkflowStore.getState().edges).toHaveLength(0)
    })
  })
})
