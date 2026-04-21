import { useState, useCallback } from 'react'
import { simulateWorkflow } from '@/api/client'
import { validateWorkflow } from '@/utils/graphValidation'
import type { WorkflowNode, WorkflowEdge, SimulationResult, ValidationError } from '@/types/workflow'

interface UseSimulateResult {
  simulate: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => Promise<void>
  result: SimulationResult | null
  validationErrors: ValidationError[]
  loading: boolean
  error: string | null
  reset: () => void
}

export function useSimulate(): UseSimulateResult {
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const simulate = useCallback(async (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    setError(null)
    setResult(null)

    const errors = validateWorkflow(nodes, edges)
    setValidationErrors(errors)

    if (errors.some((e) => e.severity === 'error')) return

    setLoading(true)
    try {
      const res = await simulateWorkflow({ nodes, edges })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed')
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setResult(null)
    setValidationErrors([])
    setError(null)
  }, [])

  return { simulate, result, validationErrors, loading, error, reset }
}
