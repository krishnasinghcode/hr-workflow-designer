import type { AutomationAction, SimulationResult, WorkflowGraph } from '@/types/workflow'

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => 'Unknown error')
    throw new Error(`API error ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

export async function fetchAutomations(): Promise<AutomationAction[]> {
  return apiFetch<AutomationAction[]>('/api/automations')
}

export async function simulateWorkflow(graph: WorkflowGraph): Promise<SimulationResult> {
  return apiFetch<SimulationResult>('/api/simulate', {
    method: 'POST',
    body: JSON.stringify(graph),
  })
}
