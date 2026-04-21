import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type {
  WorkflowNode,
  WorkflowEdge,
  WorkflowNodeData,
  HistorySnapshot,
  ValidationError,
} from '@/types/workflow'

const STORAGE_KEY = 'hr-workflow-designer-state'
const MAX_HISTORY = 50

// ─── State shape ──────────────────────────────────────────────────────────────

interface WorkflowState {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  selectedNodeId: string | null
  validationErrors: ValidationError[]

  // History for undo/redo
  past: HistorySnapshot[]
  future: HistorySnapshot[]

  // Actions
  setNodes: (nodes: WorkflowNode[]) => void
  setEdges: (edges: WorkflowEdge[]) => void
  addNode: (node: WorkflowNode) => void
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void
  deleteNode: (nodeId: string) => void
  deleteEdge: (edgeId: string) => void
  selectNode: (nodeId: string | null) => void
  setValidationErrors: (errors: ValidationError[]) => void

  // Undo / Redo
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // Persistence
  saveToStorage: () => void
  loadFromStorage: () => void
  exportWorkflow: () => string
  importWorkflow: (json: string) => void
  resetWorkflow: () => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function snapshot(state: WorkflowState): HistorySnapshot {
  return {
    nodes: JSON.parse(JSON.stringify(state.nodes)),
    edges: JSON.parse(JSON.stringify(state.edges)),
    timestamp: Date.now(),
  }
}

function persist(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges }))
  } catch {
    // storage might be unavailable
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useWorkflowStore = create<WorkflowState>()(
  subscribeWithSelector((set, get) => ({
    nodes: [],
    edges: [],
    selectedNodeId: null,
    validationErrors: [],
    past: [],
    future: [],

    setNodes: (nodes) => {
      const prev = snapshot(get())
      set((s) => ({
        nodes,
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      persist(nodes, get().edges)
    },

    setEdges: (edges) => {
      const prev = snapshot(get())
      set((s) => ({
        edges,
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      persist(get().nodes, edges)
    },

    addNode: (node) => {
      const prev = snapshot(get())
      set((s) => ({
        nodes: [...s.nodes, node],
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      persist(get().nodes, get().edges)
    },

    updateNodeData: (nodeId, data) => {
      set((s) => ({
        nodes: s.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n,
        ),
      }))
      persist(get().nodes, get().edges)
    },

    deleteNode: (nodeId) => {
      const prev = snapshot(get())
      set((s) => ({
        nodes: s.nodes.filter((n) => n.id !== nodeId),
        edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
        selectedNodeId: s.selectedNodeId === nodeId ? null : s.selectedNodeId,
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      persist(get().nodes, get().edges)
    },

    deleteEdge: (edgeId) => {
      const prev = snapshot(get())
      set((s) => ({
        edges: s.edges.filter((e) => e.id !== edgeId),
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      persist(get().nodes, get().edges)
    },

    selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

    setValidationErrors: (validationErrors) => set({ validationErrors }),

    undo: () => {
      const { past, nodes, edges } = get()
      if (past.length === 0) return
      const prev = past[past.length - 1]
      const current = snapshot(get())
      set((s) => ({
        nodes: prev.nodes,
        edges: prev.edges,
        past: s.past.slice(0, -1),
        future: [current, ...s.future.slice(0, MAX_HISTORY - 1)],
      }))
      persist(prev.nodes, prev.edges)
      void nodes; void edges
    },

    redo: () => {
      const { future } = get()
      if (future.length === 0) return
      const next = future[0]
      const current = snapshot(get())
      set((s) => ({
        nodes: next.nodes,
        edges: next.edges,
        past: [...s.past.slice(-MAX_HISTORY), current],
        future: s.future.slice(1),
      }))
      persist(next.nodes, next.edges)
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    saveToStorage: () => persist(get().nodes, get().edges),

    loadFromStorage: () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return
        const { nodes, edges } = JSON.parse(raw) as { nodes: WorkflowNode[]; edges: WorkflowEdge[] }
        set({ nodes, edges })
      } catch {
        // corrupt storage — ignore
      }
    },

    exportWorkflow: () => {
      const { nodes, edges } = get()
      return JSON.stringify({ nodes, edges }, null, 2)
    },

    importWorkflow: (json) => {
      try {
        const { nodes, edges } = JSON.parse(json) as { nodes: WorkflowNode[]; edges: WorkflowEdge[] }
        const prev = snapshot(get())
        set((s) => ({
          nodes,
          edges,
          past: [...s.past.slice(-MAX_HISTORY), prev],
          future: [],
        }))
        persist(nodes, edges)
      } catch {
        throw new Error('Invalid workflow JSON')
      }
    },

    resetWorkflow: () => {
      const prev = snapshot(get())
      set((s) => ({
        nodes: [],
        edges: [],
        selectedNodeId: null,
        validationErrors: [],
        past: [...s.past.slice(-MAX_HISTORY), prev],
        future: [],
      }))
      localStorage.removeItem(STORAGE_KEY)
    },
  })),
)
