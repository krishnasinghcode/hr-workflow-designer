import { useEffect } from 'react'
import { useWorkflowStore } from '@/store/workflowStore'

export function useKeyboardShortcuts() {
  const { undo, redo, canUndo, canRedo, selectedNodeId, deleteNode } = useWorkflowStore()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey
      const target = e.target as HTMLElement
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)

      if (isInput) return

      if (meta && e.key === 'z' && !e.shiftKey && canUndo()) {
        e.preventDefault()
        undo()
      }

      if ((meta && e.key === 'y') || (meta && e.shiftKey && e.key === 'z')) {
        if (canRedo()) {
          e.preventDefault()
          redo()
        }
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
        e.preventDefault()
        deleteNode(selectedNodeId)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo, canUndo, canRedo, selectedNodeId, deleteNode])
}
